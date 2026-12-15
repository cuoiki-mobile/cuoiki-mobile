import type { ClientSession, QueryFilter, Types } from 'mongoose';
import { inTransaction } from '../../lib/db.js';
import { toExam, toGroup, toProgress, toQuestion } from '../../lib/dto.js';
import { toPublicUrl } from '../../lib/media-url.js';
import { AppError } from '../../lib/errors.js';
import { searchFilter } from '../../lib/text.js';
import { skipOf, type PageQuery } from '../../lib/zod.js';
import {
  Exam,
  ExamSet,
  PracticeAnswer,
  Question,
  QuestionGroup,
  type Difficulty,
  type ExamType,
  type IExam,
  type IQuestion,
  type IQuestionGroup,
} from '../../models/index.js';
import { groupsOf, withMyState } from '../practice/my-questions.js';
import { countAnswers, publishedExam } from '../practice/progress.js';

export async function setNamesOf(exams: Pick<IExam, 'setId'>[]) {
  const ids = exams.flatMap((exam) => exam.setId ?? []);
  const sets = ids.length ? await ExamSet.find({ _id: { $in: ids } }, { name: 1 }).lean() : [];
  return new Map(sets.map((set) => [set._id.toString(), set.name]));
}

async function getPublishedExam(id: Types.ObjectId, session?: ClientSession) {
  const exam = await Exam.findOne({ _id: id, ...publishedExam }, null, { session }).lean();
  if (!exam) throw new AppError('NOT_FOUND');
  return exam;
}

export async function listExams(
  query: PageQuery & { year?: number; part?: number; type?: ExamType; q?: string },
  userId?: Types.ObjectId,
) {
  const filter: QueryFilter<IExam> = {
    ...publishedExam,
    ...(query.year && { year: query.year }),
    ...(query.type && { type: query.type }),
    ...(query.part && { 'parts.partNo': query.part }),
    ...searchFilter(query.q),
  };
  const [exams, total] = await Promise.all([
    Exam.find(filter).sort({ year: -1, title: 1, _id: 1 }).skip(skipOf(query)).limit(query.limit).lean(),
    Exam.countDocuments(filter),
  ]);
  const [setNames, counts] = await Promise.all([
    setNamesOf(exams),
    userId && countAnswers(userId, { examId: { $in: exams.map((exam) => exam._id) } }, '$examId'),
  ]);
  const items = exams.map((exam) => ({
    ...toExam(exam, setNames),
    progress: counts ? toProgress(exam.totalQuestions, counts.get(exam._id.toString())) : null,
  }));
  return { items, total, page: query.page, limit: query.limit };
}

export async function listYears() {
  const rows = await Exam.aggregate<{ _id: number; count: number }>([
    { $match: publishedExam },
    { $group: { _id: '$year', count: { $sum: 1 } } },
    { $sort: { _id: -1 } },
  ]);
  return {
    total: rows.reduce((sum, row) => sum + row.count, 0),
    years: rows.map((row) => ({ year: row._id, count: row.count })),
  };
}

export async function examDetail(id: Types.ObjectId, userId?: Types.ObjectId) {
  const exam = await getPublishedExam(id);
  const [setNames, counts] = await Promise.all([
    setNamesOf([exam]),
    userId && countAnswers(userId, { examId: id }, '$question.partNo'),
  ]);
  const totals = { done: 0, correct: 0 };
  for (const { done, correct } of counts?.values() ?? []) {
    totals.done += done;
    totals.correct += correct;
  }
  return {
    ...toExam(exam, setNames),
    progress: counts ? toProgress(exam.totalQuestions, totals) : null,
    partProgress: counts
      ? exam.parts.map(({ partNo, questionCount }) => ({
          partNo,
          ...toProgress(questionCount, counts.get(String(partNo))),
        }))
      : null,
  };
}

/**
 * Đọc đề và câu hỏi tại cùng một thời điểm. Nếu quản trị viên sửa đề xen giữa, app sẽ giữ câu hỏi không
 * khớp `contentVersion`, và bài thi làm từ đó bị từ chối lúc nộp.
 */
const loadExamWithQuestions = (examId: Types.ObjectId, filter: QueryFilter<IQuestion> = {}) =>
  inTransaction(async (session) => {
    const exam = await getPublishedExam(examId, session);
    const questions = await Question.find({ ...filter, examId, deletedAt: null }, null, { session })
      .sort({ orderNo: 1 })
      .lean();
    return { exam, questions };
  });

export async function examQuestions(
  examId: Types.ObjectId,
  userId: Types.ObjectId,
  query: { part?: number; difficulty?: Difficulty; filter?: 'wrong' },
) {
  const filter: QueryFilter<IQuestion> = {
    ...(query.part && { partNo: query.part }),
    ...(query.difficulty && { difficulty: query.difficulty }),
  };
  if (query.filter === 'wrong') {
    filter._id = { $in: await PracticeAnswer.distinct('questionId', { userId, examId, isCorrect: false }) };
  }
  const { exam, questions } = await loadExamWithQuestions(examId, filter);
  const [groups, items] = await Promise.all([groupsOf(questions), withMyState(userId, questions)]);
  return { examId, contentVersion: exam.contentVersion, groups, questions: items };
}

export interface PackageFile {
  url: string;
  bytes: number;
  type: 'image' | 'audio';
}

/**
 * Nội dung gói offline. Bỏ nhóm không còn câu nào để app không tải thừa. Mỗi tệp một lần, vì nhiều nhóm có
 * thể dùng chung một audio.
 */
export function packageContent(allGroups: IQuestionGroup[], questions: IQuestion[]) {
  const used = new Set(questions.map((question) => question.groupId?.toString()));
  const groups = allGroups.filter((group) => used.has(group._id.toString()));
  const files = new Map<string, PackageFile>();
  for (const { imageUrl, imageBytes, audioUrl, audioBytes } of groups) {
    if (imageUrl) files.set(imageUrl, { url: toPublicUrl(imageUrl), bytes: imageBytes, type: 'image' });
    if (audioUrl) files.set(audioUrl, { url: toPublicUrl(audioUrl), bytes: audioBytes, type: 'audio' });
  }
  return { groups: groups.map(toGroup), questions: questions.map(toQuestion), files: [...files.values()] };
}

export async function examPackage(id: Types.ObjectId) {
  const { exam, questions } = await loadExamWithQuestions(id);
  const [setNames, groups] = await Promise.all([
    setNamesOf([exam]),
    QuestionGroup.find({ examId: id }).sort({ partNo: 1, _id: 1 }).lean(),
  ]);
  return { exam: toExam(exam, setNames), ...packageContent(groups, questions) };
}
