import type { QueryFilter, Types } from 'mongoose';
import { RANDOM_GRAMMAR_COUNT } from '../../config/constants.js';
import { toProgress } from '../../lib/dto.js';
import { AppError } from '../../lib/errors.js';
import { searchFilter } from '../../lib/text.js';
import { skipOf, type PageQuery } from '../../lib/zod.js';
import {
  GrammarTopic,
  LessonProgress,
  Question,
  type Difficulty,
  type IGrammarTopic,
  type IQuestion,
} from '../../models/index.js';
import { withMyState } from '../practice/my-questions.js';
import { countAnswers } from '../practice/progress.js';

async function withProgress(userId: Types.ObjectId, topics: IGrammarTopic[]) {
  const ids = topics.map((topic) => topic._id);
  const [totals, counts] = await Promise.all([
    Question.aggregate<{ _id: Types.ObjectId; total: number }>([
      { $match: { topicId: { $in: ids }, deletedAt: null } },
      { $group: { _id: '$topicId', total: { $sum: 1 } } },
    ]),
    countAnswers(userId, { topicId: { $in: ids } }, '$topicId'),
  ]);
  const totalOf = new Map(totals.map((row) => [row._id.toString(), row.total]));
  return topics.map((topic) => {
    const id = topic._id.toString();
    return {
      id: topic._id,
      title: topic.title,
      orderNo: topic.orderNo,
      lessonCount: topic.lessons.length,
      progress: toProgress(totalOf.get(id) ?? 0, counts.get(id)),
    };
  });
}

async function getTopic(id: Types.ObjectId) {
  const topic = await GrammarTopic.findById(id).lean();
  if (!topic) throw new AppError('NOT_FOUND');
  return topic;
}

export async function listTopics(userId: Types.ObjectId, query: PageQuery & { q?: string }) {
  const filter = searchFilter(query.q);
  const [topics, total] = await Promise.all([
    GrammarTopic.find(filter).sort({ orderNo: 1, _id: 1 }).skip(skipOf(query)).limit(query.limit).lean(),
    GrammarTopic.countDocuments(filter),
  ]);
  return { items: await withProgress(userId, topics), total, page: query.page, limit: query.limit };
}

export async function topicDetail(userId: Types.ObjectId, id: Types.ObjectId) {
  const topic = await getTopic(id);
  const [[summary], learned] = await Promise.all([
    withProgress(userId, [topic]),
    LessonProgress.find({ userId, lessonId: { $in: topic.lessons.map((lesson) => lesson._id) } }).lean(),
  ]);
  const learnedAt = new Map(learned.map((row) => [row.lessonId.toString(), row.learnedAt]));
  return {
    ...summary!,
    lessons: topic.lessons.map((lesson) => ({
      id: lesson._id,
      title: lesson.title,
      content: lesson.content,
      learnedAt: learnedAt.get(lesson._id.toString()) ?? null,
    })),
  };
}

export async function topicQuestions(
  userId: Types.ObjectId,
  topicId: Types.ObjectId,
  difficulty?: Difficulty,
) {
  await getTopic(topicId);
  const questions = await Question.find({ topicId, deletedAt: null, ...(difficulty && { difficulty }) })
    .sort({ orderNo: 1 })
    .lean();
  return { questions: await withMyState(userId, questions) };
}

export async function randomQuestions(userId: Types.ObjectId) {
  const filter: QueryFilter<IQuestion> = { topicId: { $ne: null }, deletedAt: null };
  // $sample có thể trả trùng document, nên bốc ngẫu nhiên trên danh sách id.
  const ids = await Question.distinct('_id', filter);
  const picked: Types.ObjectId[] = [];
  while (ids.length && picked.length < RANDOM_GRAMMAR_COUNT) {
    picked.push(...ids.splice(Math.floor(Math.random() * ids.length), 1));
  }
  const found = await Question.find({ _id: { $in: picked } }).lean();
  const byId = new Map(found.map((question) => [question._id.toString(), question]));
  return {
    questions: await withMyState(
      userId,
      picked.flatMap((id) => byId.get(id.toString()) ?? []),
    ),
  };
}

export async function markLearned(userId: Types.ObjectId, lessonId: Types.ObjectId) {
  if (!(await GrammarTopic.exists({ 'lessons._id': lessonId }))) throw new AppError('NOT_FOUND');
  await LessonProgress.updateOne(
    { userId, lessonId },
    { $setOnInsert: { learnedAt: new Date() } },
    { upsert: true },
  );
}

export const unmarkLearned = (userId: Types.ObjectId, lessonId: Types.ObjectId) =>
  LessonProgress.deleteOne({ userId, lessonId });
