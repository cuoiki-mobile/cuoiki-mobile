import type { ClientSession, QueryFilter, Types } from 'mongoose';
import { ClientClock } from '../../lib/client-time.js';
import { inTransaction } from '../../lib/db.js';
import { toQuestion } from '../../lib/dto.js';
import { AppError, invalid } from '../../lib/errors.js';
import { dateTime, label, localDate, objectId, skipOf, z, type PageQuery } from '../../lib/zod.js';
import { Attempt, Exam, Question, type IAttempt, type IExam } from '../../models/index.js';
import { DailyTotals } from '../activity/daily.js';
import { groupsOf } from '../practice/my-questions.js';
import { summarize, toScores } from './scoring.js';

export const submitBody = z.object({
  examId: objectId,
  contentVersion: z.number().int().min(1),
  startedAt: dateTime,
  submittedAt: dateTime,
  localDate,
  timeSpentSec: z.number().int().min(0).max(10_000_000),
  autoSubmitted: z.boolean().default(false),
  answers: z
    .array(z.object({ questionId: objectId, chosen: label.nullable(), flagged: z.boolean().default(false) }))
    .min(1)
    .max(300),
});
type SubmitInput = z.output<typeof submitBody>;

export const toAttempt = (attempt: Omit<IAttempt, 'answers'>) => ({
  id: attempt._id,
  examId: attempt.examId,
  examTitle: attempt.examTitle,
  contentVersion: attempt.contentVersion,
  startedAt: attempt.startedAt,
  submittedAt: attempt.submittedAt,
  timeSpentSec: attempt.timeSpentSec,
  autoSubmitted: attempt.autoSubmitted,
  scoreListening: attempt.scoreListening,
  scoreReading: attempt.scoreReading,
  scoreTotal: attempt.scoreTotal,
  summary: {
    correct: attempt.summary.correct,
    wrong: attempt.summary.wrong,
    blank: attempt.summary.blank,
    byPart: attempt.summary.byPart.map(({ partNo, correct, total }) => ({ partNo, correct, total })),
  },
});

async function grade(exam: Pick<IExam, 'contentVersion'>, input: SubmitInput, session: ClientSession) {
  if (input.contentVersion > exam.contentVersion) {
    throw invalid({ path: 'contentVersion', message: 'Phiên bản đề không tồn tại' });
  }
  const questions = await Question.find({ examId: input.examId }, null, { session }).lean();
  const byId = new Map(questions.map((question) => [question._id.toString(), question]));
  const seen = new Set<string>();
  const answers = input.answers.map(({ questionId, chosen, flagged }, index) => {
    const id = questionId.toString();
    const path = `answers.${index}`;
    const question = byId.get(id);
    if (!question) throw invalid({ path, message: 'Câu không thuộc đề' });
    if (seen.has(id)) throw invalid({ path, message: 'Câu bị gửi hai lần' });
    if (chosen && !question.options.some((option) => option.label === chosen)) {
      throw invalid({ path, message: 'Phương án không có trong câu' });
    }
    seen.add(id);
    const { partNo, correctOption } = question;
    return {
      questionId,
      partNo: partNo!,
      chosen,
      correctOption,
      isCorrect: chosen === correctOption,
      flagged,
    };
  });

  // So với đúng phiên bản đề app đang giữ: đề có thể đã đổi câu sau khi app tải về.
  const { contentVersion } = input;
  const expected = questions.filter(
    (question) =>
      question.addedInVersion <= contentVersion &&
      (question.deletedInVersion === null || question.deletedInVersion > contentVersion),
  );
  const missing = expected.filter((question) => !seen.has(question._id.toString())).length;
  if (missing || seen.size !== expected.length) {
    throw invalid({ path: 'answers', message: `Cần gửi đúng ${expected.length} câu của đề` });
  }
  return answers;
}

export async function submitAttempt(id: string, userId: Types.ObjectId, input: SubmitInput) {
  const attempt = await inTransaction(async (session) => {
    const existing = await Attempt.findById(id, { answers: 0 }, { session }).lean();
    if (existing) {
      if (!existing.userId.equals(userId)) throw new AppError('ATTEMPT_CONFLICT');
      return existing;
    }
    // Đề đã xóa hoặc về nháp vẫn nhận, miễn là từng xuất bản.
    const exam = await Exam.findOne({ _id: input.examId, publishedAt: { $ne: null } }, null, {
      session,
    }).lean();
    if (!exam) throw new AppError('NOT_FOUND');
    const time = new ClientClock().resolve(input.submittedAt, input.localDate);
    if (!time) throw invalid({ path: 'localDate', message: 'Lệch quá 1 ngày so với submittedAt' });

    const answers = await grade(exam, input, session);
    const summary = summarize(answers);
    const [created] = await Attempt.create(
      [
        {
          _id: id,
          userId,
          examId: exam._id,
          examTitle: exam.title,
          contentVersion: input.contentVersion,
          startedAt: input.startedAt > time.at ? time.at : input.startedAt,
          submittedAt: time.at,
          timeSpentSec: input.timeSpentSec,
          autoSubmitted: input.autoSubmitted,
          answers,
          summary,
          ...toScores(summary),
        },
      ],
      { session },
    );
    const totals = new DailyTotals();
    totals.add(time.localDate, { examsDone: 1 });
    await totals.save(userId, session);
    return created!.toObject();
  });
  return toAttempt(attempt);
}

export async function listAttempts(userId: Types.ObjectId, query: PageQuery & { examId?: Types.ObjectId }) {
  const filter: QueryFilter<IAttempt> = { userId, ...(query.examId && { examId: query.examId }) };
  const [attempts, total] = await Promise.all([
    Attempt.find(filter, { answers: 0 })
      .sort({ submittedAt: -1, _id: 1 })
      .skip(skipOf(query))
      .limit(query.limit)
      .lean(),
    Attempt.countDocuments(filter),
  ]);
  return { items: attempts.map(toAttempt), total, page: query.page, limit: query.limit };
}

const CHART_POINTS = 100;

export async function attemptStats(userId: Types.ObjectId, examId?: Types.ObjectId) {
  const filter: QueryFilter<IAttempt> = { userId, ...(examId && { examId }) };
  const [latest, attemptCount, examIds, best] = await Promise.all([
    Attempt.find(filter, { answers: 0 }).sort({ submittedAt: -1, _id: 1 }).limit(CHART_POINTS).lean(),
    Attempt.countDocuments(filter),
    Attempt.distinct('examId', filter),
    Attempt.findOne({ ...filter, scoreTotal: { $ne: null } }, { scoreTotal: 1 })
      .sort({ scoreTotal: -1 })
      .lean(),
  ]);
  return {
    attemptCount,
    examCount: examIds.length,
    bestScore: best?.scoreTotal ?? null,
    points: latest.reverse().map((attempt) => ({
      attemptId: attempt._id,
      examTitle: attempt.examTitle,
      submittedAt: attempt.submittedAt,
      scoreListening: attempt.scoreListening,
      scoreReading: attempt.scoreReading,
      scoreTotal: attempt.scoreTotal,
    })),
  };
}

export async function attemptDetail(id: string, userId: Types.ObjectId) {
  const attempt = await Attempt.findOne({ _id: id, userId }).lean();
  if (!attempt) throw new AppError('NOT_FOUND');
  const questions = await Question.find({
    _id: { $in: attempt.answers.map((answer) => answer.questionId) },
  }).lean();
  const byId = new Map(questions.map((question) => [question._id.toString(), question]));
  return {
    ...toAttempt(attempt),
    groups: await groupsOf(questions),
    answers: attempt.answers
      .map((answer) => ({
        ...toQuestion(byId.get(answer.questionId.toString())!),
        partNo: answer.partNo,
        chosen: answer.chosen,
        correctOption: answer.correctOption,
        isCorrect: answer.isCorrect,
        flagged: answer.flagged,
      }))
      .sort((a, b) => a.orderNo - b.orderNo),
  };
}
