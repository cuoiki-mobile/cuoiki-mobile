import { Schema, model, type Types } from 'mongoose';

const ObjectId = Schema.Types.ObjectId;

export interface IStudySession {
  _id: string;
  userId: Types.ObjectId;
  localDate: string;
  seconds: number;
}
const studySessionSchema = new Schema<IStudySession>(
  {
    _id: { type: String, required: true },
    userId: { type: ObjectId, required: true, index: true },
    localDate: { type: String, required: true },
    seconds: { type: Number, required: true },
  },
  { timestamps: true },
);
export const StudySession = model('StudySession', studySessionSchema, 'study_sessions');

export interface ActivityCounters {
  studySeconds: number;
  xpEarned: number;
  questionsDone: number;
  cardsDone: number;
  examsDone: number;
}
export interface IDailyActivity extends ActivityCounters {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  date: string;
}
const dailyActivitySchema = new Schema<IDailyActivity>(
  {
    userId: { type: ObjectId, required: true },
    date: { type: String, required: true },
    studySeconds: { type: Number, default: 0 },
    xpEarned: { type: Number, default: 0 },
    questionsDone: { type: Number, default: 0 },
    cardsDone: { type: Number, default: 0 },
    examsDone: { type: Number, default: 0 },
  },
  { timestamps: true },
);
dailyActivitySchema.index({ userId: 1, date: 1 }, { unique: true });
export const DailyActivity = model('DailyActivity', dailyActivitySchema, 'daily_activities');

export interface IDailyGoal {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  date: string;
  content: string;
  done: boolean;
}
const dailyGoalSchema = new Schema<IDailyGoal>(
  {
    userId: { type: ObjectId, required: true },
    date: { type: String, required: true },
    content: { type: String, required: true },
    done: { type: Boolean, default: false },
  },
  { timestamps: true },
);
dailyGoalSchema.index({ userId: 1, date: 1 });
export const DailyGoal = model('DailyGoal', dailyGoalSchema, 'daily_goals');

export interface INotification {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  body: string;
  link: string | null;
  isRead: boolean;
  createdAt: Date;
}
const notificationSchema = new Schema<INotification>(
  {
    userId: { type: ObjectId, required: true },
    title: { type: String, required: true },
    body: { type: String, default: '' },
    link: { type: String, default: null },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true },
);
notificationSchema.index({ userId: 1, isRead: 1 });
notificationSchema.index({ userId: 1, createdAt: -1 });
export const Notification = model('Notification', notificationSchema, 'notifications');

export interface IFeedback {
  _id: Types.ObjectId;
  userId: Types.ObjectId | null;
  content: string;
}
const feedbackSchema = new Schema<IFeedback>(
  { userId: { type: ObjectId, default: null, index: true }, content: { type: String, required: true } },
  { timestamps: true },
);
export const Feedback = model('Feedback', feedbackSchema, 'feedbacks');
