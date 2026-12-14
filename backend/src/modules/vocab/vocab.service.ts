import { Types, type QueryFilter } from 'mongoose';
import { MATCHING_PAIRS } from '../../config/constants.js';
import { parseItems, rawId } from '../../lib/batch.js';
import { acceptReplay, ClientClock } from '../../lib/client-time.js';
import { inTransaction } from '../../lib/db.js';
import { AppError } from '../../lib/errors.js';
import { searchFilter } from '../../lib/text.js';
import { dateTime, localDate, objectId, skipOf, z, type PageQuery } from '../../lib/zod.js';
import {
  UserVocab,
  VocabSet,
  VocabTopic,
  Vocabulary,
  type IUserVocab,
  type IVocabTopic,
  type IVocabulary,
} from '../../models/index.js';
import { DailyTotals } from '../activity/daily.js';
import { scheduleReview } from './schedule.js';

const toWord = (word: IVocabulary, state?: IUserVocab) => ({
  id: word._id,
  topicId: word.topicId,
  isMine: word.ownerId !== null,
  word: word.word,
  ipa: word.ipa,
  meaning: word.meaning,
  example: word.example,
  status: state?.status ?? 'new',
  isFavorite: state?.isFavorite ?? false,
  boxLevel: state?.boxLevel ?? null,
  nextReview: state?.nextReview ?? null,
});

/** Từ người dùng được thấy: từ chung và từ của chính họ. */
const visibleTo = (userId: Types.ObjectId): QueryFilter<IVocabulary> => ({
  $or: [{ ownerId: null }, { ownerId: userId }],
});

async function withStates(userId: Types.ObjectId, words: IVocabulary[]) {
  const states = await UserVocab.find({ userId, vocabId: { $in: words.map((word) => word._id) } }).lean();
  const stateOf = new Map(states.map((state) => [state.vocabId.toString(), state]));
  return words.map((word) => toWord(word, stateOf.get(word._id.toString())));
}

export async function listSets() {
  const [sets, counts] = await Promise.all([
    VocabSet.find().sort({ name: 1 }).lean(),
    VocabTopic.aggregate<{ _id: Types.ObjectId; topics: number; words: number }>([
      { $group: { _id: '$setId', topics: { $sum: 1 }, words: { $sum: '$wordCount' } } },
    ]),
  ]);
  const countOf = new Map(counts.map((row) => [row._id.toString(), row]));
  return {
    items: sets.map((set) => {
      const count = countOf.get(set._id.toString());
      return { id: set._id, name: set.name, topicCount: count?.topics ?? 0, wordCount: count?.words ?? 0 };
    }),
  };
}

/** Đi từ các từ người dùng đã học, vì số này nhỏ hơn nhiều so với toàn bộ từ của các chủ đề. */
async function withTopicProgress(userId: Types.ObjectId, topics: IVocabTopic[]) {
  const states = await UserVocab.find({ userId, status: { $ne: 'new' } }, { vocabId: 1, status: 1 }).lean();
  const statusOf = new Map(states.map((state) => [state.vocabId.toString(), state.status]));
  const words = await Vocabulary.find(
    {
      _id: { $in: states.map((state) => state.vocabId) },
      topicId: { $in: topics.map((topic) => topic._id) },
    },
    { topicId: 1 },
  ).lean();
  const counts = new Map<string, { known: number; learning: number }>();
  for (const { _id, topicId } of words) {
    const count = counts.get(topicId!.toString()) ?? { known: 0, learning: 0 };
    count[statusOf.get(_id.toString()) as 'known' | 'learning'] += 1;
    counts.set(topicId!.toString(), count);
  }
  return topics.map((topic) => ({
    id: topic._id,
    setId: topic.setId,
    name: topic.name,
    wordCount: topic.wordCount,
    knownCount: counts.get(topic._id.toString())?.known ?? 0,
    learningCount: counts.get(topic._id.toString())?.learning ?? 0,
  }));
}

export async function listTopics(
  userId: Types.ObjectId,
  query: PageQuery & { setId?: Types.ObjectId; q?: string },
) {
  const filter: QueryFilter<IVocabTopic> = {
    ...(query.setId && { setId: query.setId }),
    ...searchFilter(query.q),
  };
  const [topics, total] = await Promise.all([
    VocabTopic.find(filter).sort({ name: 1, _id: 1 }).skip(skipOf(query)).limit(query.limit).lean(),
    VocabTopic.countDocuments(filter),
  ]);
  return { items: await withTopicProgress(userId, topics), total, page: query.page, limit: query.limit };
}

export async function topicWords(userId: Types.ObjectId, topicId: Types.ObjectId) {
  const topic = await VocabTopic.findById(topicId).lean();
  if (!topic) throw new AppError('NOT_FOUND');
  const [[summary], words] = await Promise.all([
    withTopicProgress(userId, [topic]),
    Vocabulary.find({ topicId }).sort({ _id: 1 }).lean(),
  ]);
  return { topic: summary!, words: await withStates(userId, words) };
}

export const countDue = (userId: Types.ObjectId, date: string) =>
  UserVocab.countDocuments({ userId, nextReview: { $ne: null, $lte: date } });

/** Danh sách từ theo trạng thái của người dùng, giữ thứ tự sắp xếp của `sort`. */
async function wordsByState(
  userId: Types.ObjectId,
  filter: QueryFilter<IUserVocab>,
  sort: Record<string, 1 | -1>,
  query: PageQuery,
) {
  const [states, total] = await Promise.all([
    UserVocab.find({ ...filter, userId })
      .sort(sort)
      .skip(skipOf(query))
      .limit(query.limit)
      .lean(),
    UserVocab.countDocuments({ ...filter, userId }),
  ]);
  const words = await Vocabulary.find({ _id: { $in: states.map((state) => state.vocabId) } }).lean();
  const wordOf = new Map(words.map((word) => [word._id.toString(), word]));
  const items = states.flatMap((state) => {
    const word = wordOf.get(state.vocabId.toString());
    return word ? [toWord(word, state)] : [];
  });
  return { items, total, page: query.page, limit: query.limit };
}

export async function dueWords(userId: Types.ObjectId, query: PageQuery & { date: string }) {
  const filter = { nextReview: { $ne: null, $lte: query.date } };
  const page = await wordsByState(userId, filter, { nextReview: 1, _id: 1 }, query);
  return { date: query.date, ...page };
}

export async function myWords(
  userId: Types.ObjectId,
  query: PageQuery & { status?: 'learning' | 'known'; favorite?: boolean; mine?: boolean },
) {
  const stateFilter: QueryFilter<IUserVocab> = {
    ...(query.status && { status: query.status }),
    ...(query.favorite && { isFavorite: true }),
  };
  if (!query.mine) return wordsByState(userId, stateFilter, { updatedAt: -1, _id: 1 }, query);

  const filter: QueryFilter<IVocabulary> = { ownerId: userId };
  if (query.status || query.favorite) {
    filter._id = { $in: await UserVocab.distinct('vocabId', { ...stateFilter, userId }) };
  }
  const [words, total] = await Promise.all([
    Vocabulary.find(filter).sort({ _id: -1 }).skip(skipOf(query)).limit(query.limit).lean(),
    Vocabulary.countDocuments(filter),
  ]);
  return { items: await withStates(userId, words), total, page: query.page, limit: query.limit };
}

export const reviewItem = z.object({
  vocabId: objectId,
  known: z.boolean(),
  reviewedAt: dateTime,
  localDate,
});

interface ReviewResult {
  vocabId: string | null;
  status: 'applied' | 'ignored' | 'rejected';
  boxLevel: number | null;
  nextReview: string | null;
}

export async function submitReviews(userId: Types.ObjectId, rawReviews: unknown[]) {
  const parsed = parseItems(reviewItem, rawReviews);

  return inTransaction(async (session) => {
    const results: ReviewResult[] = rawReviews.map((raw) => ({
      vocabId: rawId(raw, 'vocabId'),
      status: 'rejected',
      boxLevel: null,
      nextReview: null,
    }));
    const ids = parsed.map((review) => review.vocabId);
    const words = await Vocabulary.find(
      { _id: { $in: ids }, ...visibleTo(userId) },
      { _id: 1 },
      { session },
    ).lean();
    const visible = new Set(words.map((word) => word._id.toString()));
    const reviews = parsed
      .filter((review) => visible.has(review.vocabId.toString()))
      .sort((a, b) => a.reviewedAt.getTime() - b.reviewedAt.getTime());
    const saved = await UserVocab.find({ userId, vocabId: { $in: ids } }, null, { session }).lean();
    const states = new Map<string, Partial<IUserVocab>>(saved.map((doc) => [doc.vocabId.toString(), doc]));
    const changed = new Map<string, Partial<IUserVocab>>();
    const totals = new DailyTotals();
    const clock = new ClientClock();

    for (const review of reviews) {
      const id = review.vocabId.toString();
      const state = states.get(id);
      const result = results[review.index]!;
      const time = clock.resolve(review.reviewedAt, review.localDate);
      if (!time) continue;
      const accepted = acceptReplay(
        state && {
          lastAt: state.lastReviewedAt ?? null,
          lastClientAt: state.clientReviewedAt ?? null,
          clampedTimes: state.clampedTimes ?? [],
        },
        review.reviewedAt,
        time,
      );
      if (accepted) {
        const next: Partial<IUserVocab> = {
          ...scheduleReview(state?.boxLevel ?? null, review.known, time.localDate),
          status: review.known ? 'known' : 'learning',
          lastReviewedAt: accepted.at,
          clientReviewedAt: accepted.clientAt,
          clampedTimes: accepted.clampedTimes,
        };
        states.set(id, next);
        changed.set(id, next);
        totals.add(time.localDate, { cardsDone: 1 });
      }
      result.status = accepted ? 'applied' : 'ignored';
      result.boxLevel = states.get(id)?.boxLevel ?? null;
      result.nextReview = states.get(id)?.nextReview ?? null;
    }

    if (changed.size) {
      await UserVocab.bulkWrite(
        [...changed].map(([id, fields]) => ({
          updateOne: {
            filter: { userId, vocabId: new Types.ObjectId(id) },
            update: { $set: fields },
            upsert: true,
          },
        })),
        { session },
      );
      await totals.save(userId, session);
    }
    return { results };
  });
}

export async function setFavorite(userId: Types.ObjectId, vocabId: Types.ObjectId, isFavorite: boolean) {
  if (!isFavorite) {
    await UserVocab.updateOne({ userId, vocabId }, { $set: { isFavorite } });
    return;
  }
  if (!(await Vocabulary.exists({ _id: vocabId, ...visibleTo(userId) }))) throw new AppError('NOT_FOUND');
  await UserVocab.updateOne({ userId, vocabId }, { $set: { isFavorite } }, { upsert: true });
}

type WordInput = Pick<IVocabulary, 'word' | 'meaning'> & Partial<Pick<IVocabulary, 'ipa' | 'example'>>;

export async function addWord(userId: Types.ObjectId, input: WordInput) {
  const word = await Vocabulary.create({ ...input, ownerId: userId });
  return toWord(word.toObject());
}

export async function editWord(userId: Types.ObjectId, id: Types.ObjectId, input: Partial<WordInput>) {
  const word = await Vocabulary.findOneAndUpdate(
    { _id: id, ownerId: userId },
    { $set: input },
    { returnDocument: 'after' },
  ).lean();
  if (!word) throw new AppError('NOT_FOUND');
  return (await withStates(userId, [word]))[0]!;
}

export async function deleteWord(userId: Types.ObjectId, id: Types.ObjectId) {
  await inTransaction(async (session) => {
    const { deletedCount } = await Vocabulary.deleteOne({ _id: id, ownerId: userId }, { session });
    if (!deletedCount) throw new AppError('NOT_FOUND');
    await UserVocab.deleteMany({ vocabId: id }, { session });
  });
}

/** Các cặp từ và nghĩa không trùng nhau, để mỗi từ chỉ ghép được với đúng một nghĩa. */
export async function matchingGame(topicId?: Types.ObjectId) {
  if (topicId && !(await VocabTopic.exists({ _id: topicId }))) throw new AppError('NOT_FOUND');
  const sample = await Vocabulary.aggregate<IVocabulary>([
    { $match: topicId ? { topicId } : { ownerId: null } },
    { $sample: { size: MATCHING_PAIRS * 3 } },
  ]);
  const words = new Set<string>();
  const meanings = new Set<string>();
  const pairs = sample.filter(({ word, meaning }) => {
    const [w, m] = [word.toLowerCase(), meaning.toLowerCase()];
    if (words.has(w) || meanings.has(m)) return false;
    words.add(w);
    meanings.add(m);
    return true;
  });
  return {
    pairs: pairs.slice(0, MATCHING_PAIRS).map(({ _id, word, meaning }) => ({ vocabId: _id, word, meaning })),
  };
}
