import type { PipelineStage, QueryFilter, Types } from 'mongoose';
import { WEAK_PART_MIN_ANSWERS } from '../../config/constants.js';
import { toProgress, type Progress } from '../../lib/dto.js';
import { Exam, PracticeAnswer, Question, type IPracticeAnswer } from '../../models/index.js';

export const publishedExam = { status: 'published', deletedAt: null } as const;

/** Đếm câu đã làm theo nhóm, bỏ câu đã xóa tiến độ và câu đã xóa mềm. */
export async function countAnswers(
  userId: Types.ObjectId,
  filter: QueryFilter<IPracticeAnswer>,
  key: '$examId' | '$topicId' | '$question.partNo' | '$question.difficulty',
) {
  const rows = await PracticeAnswer.aggregate<{ _id: unknown; done: number; correct: number }>([
    { $match: { ...filter, userId, chosen: { $ne: null } } as PipelineStage.Match['$match'] },
    {
      $lookup: {
        from: Question.collection.name,
        localField: 'questionId',
        foreignField: '_id',
        as: 'question',
        pipeline: [{ $match: { deletedAt: null } }, { $project: { partNo: 1, difficulty: 1 } }],
      },
    },
    { $unwind: '$question' },
    { $group: { _id: key, done: { $sum: 1 }, correct: { $sum: { $cond: ['$isCorrect', 1, 0] } } } },
  ]);
  return new Map(rows.map(({ _id, done, correct }) => [String(_id), { done, correct }]));
}

async function countByDifficulty(filter: PipelineStage.Match['$match']) {
  const rows = await Question.aggregate<{ _id: unknown; total: number }>([
    { $match: { ...filter, deletedAt: null } },
    { $group: { _id: '$difficulty', total: { $sum: 1 } } },
  ]);
  return new Map(rows.map(({ _id, total }) => [String(_id), total]));
}

const sum = (rows: Progress[]) => {
  const add = (key: 'total' | 'done' | 'correct') => rows.reduce((acc, row) => acc + row[key], 0);
  return toProgress(add('total'), { done: add('done'), correct: add('correct') });
};

export async function progressByPart(userId: Types.ObjectId) {
  const exams = await Exam.find(publishedExam, { parts: 1 }).lean();
  const totals = new Map<number, number>();
  for (const { partNo, questionCount } of exams.flatMap((exam) => exam.parts)) {
    totals.set(partNo, (totals.get(partNo) ?? 0) + questionCount);
  }
  const filter = { examId: { $in: exams.map((exam) => exam._id) } };
  const counts = await countAnswers(userId, filter, '$question.partNo');
  return [...totals]
    .map(([partNo, total]) => ({ partNo, ...toProgress(total, counts.get(String(partNo))) }))
    .sort((a, b) => a.partNo - b.partNo);
}

export async function overallProgress(userId: Types.ObjectId, source: 'exam' | 'grammar') {
  const filter =
    source === 'exam'
      ? { examId: { $in: await Exam.distinct('_id', publishedExam) } }
      : { topicId: { $ne: null } };
  const [byPart, totals, counts] = await Promise.all([
    source === 'exam' ? progressByPart(userId) : [],
    countByDifficulty(filter),
    countAnswers(userId, filter, '$question.difficulty'),
  ]);
  const byDifficulty = (['easy', 'medium', 'hard'] as const).map((difficulty) => ({
    difficulty,
    ...toProgress(totals.get(difficulty) ?? 0, counts.get(difficulty)),
  }));
  return { overall: sum(byDifficulty), byPart, byDifficulty };
}

/** Part có độ chính xác thấp nhất trong các Part đã làm đủ số câu, `null` nếu chưa đủ dữ liệu. */
export function findWeakPart<T extends Pick<Progress, 'done' | 'accuracy'>>(parts: T[]): T | null {
  const candidates = parts.filter((part) => part.done >= WEAK_PART_MIN_ANSWERS && part.accuracy < 100);
  return candidates.sort((a, b) => a.accuracy - b.accuracy)[0] ?? null;
}
