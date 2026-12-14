import { Schema, model, type Types } from 'mongoose';

export interface UserSettings {
  remindEnabled: boolean;
  remindTime: string;
  newExamNotify: boolean;
  theme: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
}

export interface IUser {
  _id: Types.ObjectId;
  email: string;
  passwordHash: string;
  displayName: string;
  role: 'user' | 'admin';
  status: 'active' | 'locked';
  targetScore: number | null;
  targetDate: string | null;
  totalXp: number;
  settings: UserSettings;
  createdAt: Date;
}

const settingsSchema = new Schema<UserSettings>(
  {
    remindEnabled: { type: Boolean, default: false },
    remindTime: { type: String, default: '20:00' },
    newExamNotify: { type: Boolean, default: true },
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    fontSize: { type: String, enum: ['small', 'medium', 'large'], default: 'medium' },
  },
  { _id: false },
);

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    displayName: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    status: { type: String, enum: ['active', 'locked'], default: 'active' },
    targetScore: { type: Number, default: null },
    targetDate: { type: String, default: null },
    totalXp: { type: Number, default: 0 },
    settings: { type: settingsSchema, default: () => ({}) },
  },
  { timestamps: true },
);
export const User = model('User', userSchema, 'users');

export interface IRefreshToken {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  /** Giữ nguyên qua các lần làm mới, có trong access token, để hủy được cả phiên. */
  sessionId: string;
  tokenHash: string;
  usedAt: Date | null;
  expiresAt: Date;
}
const refreshTokenSchema = new Schema<IRefreshToken>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    usedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true },
);
export const RefreshToken = model('RefreshToken', refreshTokenSchema, 'refresh_tokens');

export interface ILoginAttempt {
  _id: Types.ObjectId;
  email: string;
  failCount: number;
  lockUntil: Date | null;
  expiresAt: Date;
}
const loginAttemptSchema = new Schema<ILoginAttempt>(
  {
    email: { type: String, required: true, unique: true },
    failCount: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true },
);
export const LoginAttempt = model('LoginAttempt', loginAttemptSchema, 'login_attempts');
