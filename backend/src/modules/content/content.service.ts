import type { Types } from 'mongoose';
import { AppError } from '../../lib/errors.js';
import { searchFilter } from '../../lib/text.js';
import { skipOf, type PageQuery } from '../../lib/zod.js';
import {
  Exam,
  Feedback,
  GrammarTopic,
  Notification,
  Video,
  VideoProgress,
  VocabTopic,
} from '../../models/index.js';
import { publishedExam } from '../practice/progress.js';

export async function listNotifications(userId: Types.ObjectId, query: PageQuery) {
  const [items, total, unread] = await Promise.all([
    Notification.find({ userId })
      .sort({ createdAt: -1, _id: -1 })
      .skip(skipOf(query))
      .limit(query.limit)
      .lean(),
    Notification.countDocuments({ userId }),
    Notification.countDocuments({ userId, isRead: false }),
  ]);
  return {
    items: items.map(({ _id, title, body, link, isRead, createdAt }) => ({
      id: _id,
      title,
      body,
      link,
      isRead,
      createdAt,
    })),
    unread,
    total,
    page: query.page,
    limit: query.limit,
  };
}

export async function readNotification(userId: Types.ObjectId, id: Types.ObjectId) {
  const { matchedCount } = await Notification.updateOne({ _id: id, userId }, { isRead: true });
  if (!matchedCount) throw new AppError('NOT_FOUND');
}

const SEARCH_LIMIT = 10;

export async function search(q: string) {
  const filter = searchFilter(q);
  if (!filter.searchText) return { exams: [], grammarTopics: [], vocabTopics: [] };
  const [exams, grammarTopics, vocabTopics] = await Promise.all([
    Exam.find({ ...publishedExam, ...filter }, { title: 1, year: 1 })
      .sort({ year: -1, title: 1 })
      .limit(SEARCH_LIMIT)
      .lean(),
    GrammarTopic.find(filter, { title: 1 }).sort({ orderNo: 1 }).limit(SEARCH_LIMIT).lean(),
    VocabTopic.find(filter, { name: 1 }).sort({ name: 1 }).limit(SEARCH_LIMIT).lean(),
  ]);
  return {
    exams: exams.map(({ _id, title, year }) => ({ id: _id, title, year })),
    grammarTopics: grammarTopics.map(({ _id, title }) => ({ id: _id, title })),
    vocabTopics: vocabTopics.map(({ _id, name }) => ({ id: _id, title: name })),
  };
}

export const addFeedback = (userId: Types.ObjectId | null, content: string) =>
  Feedback.create({ userId, content });

export async function listVideos(userId: Types.ObjectId) {
  const [videos, progress] = await Promise.all([
    Video.find().sort({ _id: 1 }).lean(),
    VideoProgress.find({ userId }).lean(),
  ]);
  const positions = new Map(progress.map((row) => [row.videoId.toString(), row.positionSec]));
  return {
    items: videos.map(({ _id, title, url, durationSec }) => ({
      id: _id,
      title,
      url,
      durationSec,
      positionSec: positions.get(_id.toString()) ?? 0,
    })),
  };
}

export async function saveVideoPosition(
  userId: Types.ObjectId,
  videoId: Types.ObjectId,
  positionSec: number,
) {
  const video = await Video.findById(videoId, { durationSec: 1 }).lean();
  if (!video) throw new AppError('NOT_FOUND');
  await VideoProgress.updateOne(
    { userId, videoId },
    { $set: { positionSec: Math.min(positionSec, video.durationSec) } },
    { upsert: true },
  );
}
