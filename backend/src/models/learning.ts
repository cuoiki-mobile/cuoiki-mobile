import { Schema, model, type Types } from 'mongoose';
import type { Label } from './content.js';

const ObjectId = Schema.Types.ObjectId;

export interface AttemptAnswer {
  questionId: Types.ObjectId;
  partNo: number;
  chosen: Label | null;
  /** Đáp án tại lúc nộp. Sửa đề sau này không làm đổi lịch sử. */
  correctOption: Label;
  isCorrect: boolean;
  flagged: boolean;
}
export interface AttemptSummary {
  correct: number;
  wrong: number;
  blank: number;
  byPart: { partNo: number; correct: number; total: number }[];
}
export interface IAttempt {
  _id: string;
  userId: Types.ObjectId;
  examId: Types.ObjectId;
  examTitle: string;
  contentVersion: number;
  startedAt: Date;
  submittedAt: Date;
  timeSpentSec: number;
  autoSubmitted: boolean;
  answers: AttemptAnswer[];
  summary: AttemptSummary;
  scoreListening: number | null;
  scoreReading: number | null;
  scoreTotal: number | null;
}
const attemptSchema = new Schema<IAttempt>(
  {
    _id: { type: String, required: true },
    userId: { type: ObjectId, required: true },
    examId: { type: ObjectId, required: true },
    examTitle: { type: String, required: true },
    contentVersion: { type: Number, required: true },
    startedAt: { type: Date, required: true },
    submittedAt: { type: Date, required: true },
    timeSpentSec: { type: Number, required: true },
    autoSubmitted: { type: Boolean, default: false },
    answers: [
      {
        _id: false,
        questionId: ObjectId,
        partNo: Number,
        chosen: { type: String, default: null },
        correctOption: String,
        isCorrect: Boolean,
        flagged: Boolean,
      },
    ],
    summary: {
      type: new Schema<AttemptSummary>(
        {
          correct: Number,
          wrong: Number,
          blank: Number,
          byPart: [{ _id: false, partNo: Number, correct: Number, total: Number }],
        },
        { _id: false },
      ),
      required: true,
    },
    scoreListening: { type: Number, default: null },
    scoreReading: { type: Number, default: null },
    scoreTotal: { type: Number, default: null },
  },
  { timestamps: true },
);
attemptSchema.index({ userId: 1, submittedAt: -1 });
attemptSchema.index({ userId: 1, examId: 1, submittedAt: -1 });
export const Attempt = model('Attempt', attemptSchema, 'attempts');

/** Mỗi người dùng, mỗi câu một document. `chosen: null` nghĩa là chưa làm hoặc đã xóa tiến độ. */
export interface IPracticeAnswer {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  questionId: Types.ObjectId;
  examId: Types.ObjectId | null;
  partNo: number | null;
  topicId: Types.ObjectId | null;
  chosen: Label | null;
  isCorrect: boolean | null;
  answeredAt: Date | null;
  clientAnsweredAt: Date | null;
  clampedTimes: Date[];
  resetAt: Date | null;
  xpAwarded: boolean;
}
const practiceAnswerSchema = new Schema<IPracticeAnswer>(
  {
    userId: { type: ObjectId, required: true },
    questionId: { type: ObjectId, required: true },
    examId: { type: ObjectId, default: null },
    partNo: { type: Number, default: null },
    topicId: { type: ObjectId, default: null },
    chosen: { type: String, default: null },
    isCorrect: { type: Boolean, default: null },
    answeredAt: { type: Date, default: null },
    clientAnsweredAt: { type: Date, default: null },
    clampedTimes: { type: [Date], default: [] },
    resetAt: { type: Date, default: null },
    xpAwarded: { type: Boolean, default: false },
  },
  { timestamps: true },
);
practiceAnswerSchema.index({ userId: 1, questionId: 1 }, { unique: true });
practiceAnswerSchema.index({ userId: 1, examId: 1 });
practiceAnswerSchema.index({ userId: 1, topicId: 1 });
export const PracticeAnswer = model('PracticeAnswer', practiceAnswerSchema, 'practice_answers');

export interface IBookmark {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  questionId: Types.ObjectId;
  createdAt: Date;
}
const bookmarkSchema = new Schema<IBookmark>(
  { userId: { type: ObjectId, required: true }, questionId: { type: ObjectId, required: true } },
  { timestamps: true },
);
bookmarkSchema.index({ userId: 1, questionId: 1 }, { unique: true });
export const Bookmark = model('Bookmark', bookmarkSchema, 'bookmarks');

export interface ILessonProgress {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  lessonId: Types.ObjectId;
  learnedAt: Date;
}
const lessonProgressSchema = new Schema<ILessonProgress>(
  {
    userId: { type: ObjectId, required: true },
    lessonId: { type: ObjectId, required: true },
    learnedAt: { type: Date, required: true },
  },
  { timestamps: true },
);
lessonProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });
export const LessonProgress = model('LessonProgress', lessonProgressSchema, 'lesson_progress');

export type VocabStatus = 'new' | 'learning' | 'known';
export interface IUserVocab {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  vocabId: Types.ObjectId;
  status: VocabStatus;
  isFavorite: boolean;
  boxLevel: number | null;
  nextReview: string | null;
  lastReviewedAt: Date | null;
  clientReviewedAt: Date | null;
  clampedTimes: Date[];
}
const userVocabSchema = new Schema<IUserVocab>(
  {
    userId: { type: ObjectId, required: true },
    vocabId: { type: ObjectId, required: true },
    status: { type: String, enum: ['new', 'learning', 'known'], default: 'new' },
    isFavorite: { type: Boolean, default: false },
    boxLevel: { type: Number, default: null },
    nextReview: { type: String, default: null },
    lastReviewedAt: { type: Date, default: null },
    clientReviewedAt: { type: Date, default: null },
    clampedTimes: { type: [Date], default: [] },
  },
  { timestamps: true },
);
userVocabSchema.index({ userId: 1, vocabId: 1 }, { unique: true });
userVocabSchema.index({ userId: 1, nextReview: 1 });
export const UserVocab = model('UserVocab', userVocabSchema, 'user_vocab');

export interface IVideoProgress {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  videoId: Types.ObjectId;
  positionSec: number;
}
const videoProgressSchema = new Schema<IVideoProgress>(
  {
    userId: { type: ObjectId, required: true },
    videoId: { type: ObjectId, required: true },
    positionSec: { type: Number, required: true },
  },
  { timestamps: true },
);
videoProgressSchema.index({ userId: 1, videoId: 1 }, { unique: true });
export const VideoProgress = model('VideoProgress', videoProgressSchema, 'video_progress');
