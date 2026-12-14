import { Types, type QueryFilter } from 'mongoose';
import { XP_PER_CORRECT } from '../../config/constants.js';
import { parseItems, rawId } from '../../lib/batch.js';
import { acceptReplay, ClientClock } from '../../lib/client-time.js';
import { inTransaction } from '../../lib/db.js';
import { AppError } from '../../lib/errors.js';
import { dateTime, label, localDate, objectId, skipOf, z, type PageQuery } from '../../lib/zod.js';
import {
  Bookmark,
  Exam,
  PracticeAnswer,
  Question,
  User,
  type IPracticeAnswer,
  type IQuestion,
} from '../../models/index.js';
import { DailyTotals } from '../activity/daily.js';
import { groupsOf, withMyState } from './my-questions.js';

export const answerItem = z.object({ questionId: objectId, chosen: label, answeredAt: dateTime, localDate });
type AnswerItem = z.output<typeof answerItem>;

interface AnswerResult {
  questionId: string | null;
  status: 'applied' | 'ignored' | 'rejected';
  isCorrect: boolean | null;
  xpEarned: number;
}

/** Các câu được phép trả lời: câu ngữ pháp, và câu của đề từng xuất bản (kể cả đã xóa hoặc về nháp). */
async function loadAnswerable(ids: Types.ObjectId[]) {
  const questions = await Question.find(
    { _id: { $in: ids } },
    { examId: 1, partNo: 1, topicId: 1, options: 1, correctOption: 1 },
  ).lean();
  const examIds = questions.flatMap((question) => question.examId ?? []);
  const released = await Exam.distinct('_id', { _id: { $in: examIds }, publishedAt: { $ne: null } });
  const releasedIds = new Set(released.map(String));
  return new Map(
    questions
      .filter((question) => !question.examId || releasedIds.has(question.examId.toString()))
      .map((question) => [question._id.toString(), question]),
  );
}

export async function submitAnswers(userId: Types.ObjectId, rawAnswers: unknown[]) {
  const parsed = parseItems(answerItem, rawAnswers);
  const questions = await loadAnswerable(parsed.map((answer) => answer.questionId));
  const answers = parsed
    .filter(({ questionId, chosen }) =>
      questions.get(questionId.toString())?.options.some((option) => option.label === chosen),
    )
    .sort((a, b) => a.answeredAt.getTime() - b.answeredAt.getTime());

  return inTransaction(async (session) => {
    const results: AnswerResult[] = rawAnswers.map((raw) => ({
      questionId: rawId(raw, 'questionId'),
      status: 'rejected',
      isCorrect: null,
      xpEarned: 0,
    }));
    const saved = await PracticeAnswer.find(
      { userId, questionId: { $in: answers.map((answer) => answer.questionId) } },
      null,
      { session },
    ).lean();
    const states = new Map<string, Partial<IPracticeAnswer>>(
      saved.map((doc) => [doc.questionId.toString(), doc]),
    );
    const changed = new Set<string>();
    const totals = new DailyTotals();
    const clock = new ClientClock();
    let xp = 0;

    for (const answer of answers) {
      const id = answer.questionId.toString();
      const { next, ...result } = applyAnswer(answer, questions.get(id)!, states.get(id), clock);
      Object.assign(results[answer.index]!, result);
      if (!next) continue;
      states.set(id, next.state);
      changed.add(id);
      totals.add(next.localDate, { questionsDone: 1, xpEarned: result.xpEarned });
      xp += result.xpEarned;
    }

    if (changed.size) {
      await PracticeAnswer.bulkWrite(
        [...changed].map((id) => ({
          updateOne: {
            filter: { userId, questionId: new Types.ObjectId(id) },
            update: { $set: states.get(id)! },
            upsert: true,
          },
        })),
        { session },
      );
      await totals.save(userId, session);
    }
    const user = await User.findByIdAndUpdate(
      userId,
      { $inc: { totalXp: xp } },
      { session, returnDocument: 'after', projection: { totalXp: 1 } },
    ).lean();
    if (!user) throw new AppError('SESSION_EXPIRED'); // tài khoản vừa bị xóa
    return { results, totalXp: user.totalXp };
  });
}

function applyAnswer(
  answer: AnswerItem,
  question: Pick<IQuestion, 'examId' | 'partNo' | 'topicId' | 'correctOption'>,
  state: Partial<IPracticeAnswer> | undefined,
  clock: ClientClock,
): Omit<AnswerResult, 'questionId'> & { next?: { localDate: string; state: Partial<IPracticeAnswer> } } {
  const isCorrect = answer.chosen === question.correctOption;
  const time = clock.resolve(answer.answeredAt, answer.localDate);
  if (!time) return { status: 'rejected', isCorrect: null, xpEarned: 0 };

  const accepted = acceptReplay(
    state && {
      lastAt: state.answeredAt ?? null,
      lastClientAt: state.clientAnsweredAt ?? null,
      resetAt: state.resetAt ?? null,
      clampedTimes: state.clampedTimes ?? [],
    },
    answer.answeredAt,
    time,
  );
  if (!accepted) return { status: 'ignored', isCorrect, xpEarned: 0 };

  return {
    status: 'applied',
    isCorrect,
    xpEarned: isCorrect && !state?.xpAwarded ? XP_PER_CORRECT : 0,
    next: {
      localDate: time.localDate,
      state: {
        examId: question.examId,
        partNo: question.partNo,
        topicId: question.topicId,
        chosen: answer.chosen,
        isCorrect,
        answeredAt: accepted.at,
        clientAnsweredAt: accepted.clientAt,
        clampedTimes: accepted.clampedTimes,
        resetAt: state?.resetAt ?? null,
        xpAwarded: isCorrect || (state?.xpAwarded ?? false),
      },
    },
  };
}

/**
 * Không xóa document: giữ `xpAwarded` để không cày lại XP, `resetAt` để chặn câu trả lời cũ gửi muộn. Câu
 * chưa có bản ghi cũng được tạo để giữ `resetAt`, vì câu trả lời của nó có thể đang chờ đồng bộ trên máy.
 */
export async function resetProgress(
  userId: Types.ObjectId,
  scope: { examId: Types.ObjectId } | { topicId: Types.ObjectId },
) {
  await inTransaction(async (session) => {
    const questions = await Question.find(scope, { examId: 1, partNo: 1, topicId: 1 }, { session }).lean();
    if (!questions.length) return;
    const cleared = { chosen: null, isCorrect: null, answeredAt: null, resetAt: new Date() };
    await PracticeAnswer.bulkWrite(
      questions.map(({ _id, examId, partNo, topicId }) => ({
        updateOne: {
          filter: { userId, questionId: _id },
          update: { $set: { examId, partNo, topicId, ...cleared } },
          upsert: true,
        },
      })),
      { session },
    );
  });
}

/** Ghép câu hỏi theo đúng thứ tự `ids`, kèm đoạn văn và trạng thái của người dùng. */
async function questionsInOrder(userId: Types.ObjectId, ids: Types.ObjectId[]) {
  const found = await Question.find({ _id: { $in: ids } }).lean();
  const byId = new Map(found.map((question) => [question._id.toString(), question]));
  const questions = ids.flatMap((id) => byId.get(id.toString()) ?? []);
  const [groups, items] = await Promise.all([groupsOf(questions), withMyState(userId, questions)]);
  return { groups, items };
}

/** Câu sai gần đây nhất trước. Gồm cả câu đã xóa mềm, vì người học vẫn cần đọc lại. */
export async function wrongQuestions(
  userId: Types.ObjectId,
  query: PageQuery & { source?: 'exam' | 'grammar'; topicId?: Types.ObjectId; examId?: Types.ObjectId },
) {
  const filter: QueryFilter<IPracticeAnswer> = { userId, isCorrect: false };
  if (query.source === 'exam') filter.examId = { $ne: null };
  if (query.source === 'grammar') filter.topicId = { $ne: null };
  if (query.examId) filter.examId = query.examId;
  if (query.topicId) filter.topicId = query.topicId;
  const [answers, total] = await Promise.all([
    PracticeAnswer.find(filter, { questionId: 1 })
      .sort({ answeredAt: -1, _id: 1 })
      .skip(skipOf(query))
      .limit(query.limit)
      .lean(),
    PracticeAnswer.countDocuments(filter),
  ]);
  const ids = answers.map((answer) => answer.questionId);
  return { ...(await questionsInOrder(userId, ids)), total, page: query.page, limit: query.limit };
}

export async function bookmarkedQuestions(userId: Types.ObjectId, query: PageQuery) {
  const [bookmarks, total] = await Promise.all([
    Bookmark.find({ userId }).sort({ createdAt: -1, _id: 1 }).skip(skipOf(query)).limit(query.limit).lean(),
    Bookmark.countDocuments({ userId }),
  ]);
  const ids = bookmarks.map((bookmark) => bookmark.questionId);
  return { ...(await questionsInOrder(userId, ids)), total, page: query.page, limit: query.limit };
}

export async function addBookmark(userId: Types.ObjectId, questionId: Types.ObjectId) {
  if (!(await loadAnswerable([questionId])).size) throw new AppError('NOT_FOUND');
  await Bookmark.updateOne(
    { userId, questionId },
    { $setOnInsert: { userId, questionId } },
    { upsert: true },
  );
}

export const removeBookmark = (userId: Types.ObjectId, questionId: Types.ObjectId) =>
  Bookmark.deleteOne({ userId, questionId });
