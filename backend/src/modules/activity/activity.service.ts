import type { Types } from 'mongoose';
import { STUDY_GOAL_SECONDS } from '../../config/constants.js';
import { parseItems, rawId } from '../../lib/batch.js';
import { diffDays, vietnamDate, weekOf } from '../../lib/date.js';
import { inTransaction } from '../../lib/db.js';
import { AppError } from '../../lib/errors.js';
import { localDate, uuid, z } from '../../lib/zod.js';
import type { AuthUser } from '../../middleware/auth.js';
import {
  Attempt,
  DailyActivity,
  DailyGoal,
  Notification,
  StudySession,
  type IDailyGoal,
} from '../../models/index.js';
import { findWeakPart, progressByPart } from '../practice/progress.js';
import { countDue } from '../vocab/vocab.service.js';
import { DailyTotals } from './daily.js';
import { computeStreak, isActiveDay, toLevel } from './stats.js';

const toGoal = (goal: IDailyGoal) => ({
  id: goal._id,
  date: goal.date,
  content: goal.content,
  done: goal.done,
});

/** Mỗi người mỗi ngày một document nhỏ, nên đọc hết để tính streak và tổng thời gian. */
async function loadActivity(userId: Types.ObjectId, date: string) {
  const rows = await DailyActivity.find({ userId }).lean();
  const byDate = new Map(rows.map((row) => [row.date, row]));
  const activeDates = new Set(rows.filter(isActiveDay).map((row) => row.date));
  const today = byDate.get(date);
  return {
    byDate,
    activeDates,
    streak: computeStreak(activeDates, date),
    totalStudySeconds: rows.reduce((sum, row) => sum + row.studySeconds, 0),
    xpToday: today?.xpEarned ?? 0,
    studySecondsToday: today?.studySeconds ?? 0,
    examsToday: today?.examsDone ?? 0,
  };
}

export async function home(user: AuthUser, date: string) {
  const userId = user._id;
  const [activity, parts, dueCards, unreadNotifications, lastExam] = await Promise.all([
    loadActivity(userId, date),
    progressByPart(userId),
    countDue(userId, date),
    Notification.countDocuments({ userId, isRead: false }),
    Attempt.findOne({ userId, scoreTotal: { $ne: null } }, { scoreTotal: 1 })
      .sort({ submittedAt: -1 })
      .lean(),
  ]);
  const currentScore = lastExam?.scoreTotal ?? null;
  const weak = findWeakPart(parts);
  return {
    date,
    displayName: user.displayName,
    streak: activity.streak,
    studiedToday: activity.activeDates.has(date),
    totalStudySeconds: activity.totalStudySeconds,
    week: weekOf(date).map((day) => ({
      date: day,
      studySeconds: activity.byDate.get(day)?.studySeconds ?? 0,
      active: activity.activeDates.has(day),
    })),
    xp: { ...toLevel(user.totalXp), today: activity.xpToday },
    goal: user.targetScore && {
      targetScore: user.targetScore,
      targetDate: user.targetDate,
      daysLeft: user.targetDate && Math.max(0, diffDays(date, user.targetDate)),
      currentScore,
      percent: Math.min(100, Math.round(((currentScore ?? 0) / user.targetScore) * 100)),
    },
    weakPart: weak && { partNo: weak.partNo, done: weak.done, accuracy: weak.accuracy },
    dueCards,
    unreadNotifications,
  };
}

export async function today(user: AuthUser, date: string) {
  const [activity, dueCards, goals] = await Promise.all([
    loadActivity(user._id, date),
    countDue(user._id, date),
    DailyGoal.find({ userId: user._id, date }).sort({ _id: 1 }).lean(),
  ]);
  const tasks = [
    { key: 'review_cards', done: dueCards === 0 },
    { key: 'study_30_minutes', done: activity.studySecondsToday >= STUDY_GOAL_SECONDS },
    { key: 'take_exam', done: activity.examsToday >= 1 },
  ];
  return {
    date,
    streak: activity.streak,
    xpToday: activity.xpToday,
    studySeconds: activity.studySecondsToday,
    studyGoalSeconds: STUDY_GOAL_SECONDS,
    dueCards,
    tasks,
    tasksDone: tasks.filter((task) => task.done).length,
    tasksTotal: tasks.length,
    goals: goals.map(toGoal),
  };
}

export const sessionItem = z.object({ id: uuid, localDate, seconds: z.number().int().min(1).max(86_400) });

interface SessionResult {
  id: string | null;
  status: 'applied' | 'ignored' | 'rejected';
}

export async function addStudySessions(userId: Types.ObjectId, rawSessions: unknown[]) {
  const today = vietnamDate();
  return inTransaction(async (session) => {
    const results: SessionResult[] = rawSessions.map((raw) => ({ id: rawId(raw, 'id'), status: 'rejected' }));
    const parsed = parseItems(sessionItem, rawSessions);
    const saved = await StudySession.find(
      { _id: { $in: parsed.map((item) => item.id) } },
      { userId: 1 },
      { session },
    ).lean();
    const ownerOf = new Map(saved.map((doc) => [doc._id, doc.userId]));
    const totals = new DailyTotals();
    const created = [];
    for (const { id, localDate, seconds, index } of parsed) {
      const owner = ownerOf.get(id);
      if (owner) {
        results[index]!.status = owner.equals(userId) ? 'ignored' : 'rejected';
        continue;
      }
      // Phiên học không có giờ làm để so, nên chỉ sửa ngày nằm ở tương lai do đồng hồ máy chạy nhanh.
      const date = diffDays(today, localDate) > 1 ? today : localDate;
      ownerOf.set(id, userId);
      created.push({ _id: id, userId, localDate: date, seconds });
      totals.add(date, { studySeconds: seconds });
      results[index]!.status = 'applied';
    }
    if (created.length) {
      await StudySession.insertMany(created, { session });
      await totals.save(userId, session);
    }
    return { results };
  });
}

export async function addGoal(userId: Types.ObjectId, input: { date: string; content: string }) {
  return toGoal((await DailyGoal.create({ userId, ...input })).toObject());
}

export async function editGoal(
  userId: Types.ObjectId,
  id: Types.ObjectId,
  input: { content?: string; done?: boolean },
) {
  const goal = await DailyGoal.findOneAndUpdate(
    { _id: id, userId },
    { $set: input },
    { returnDocument: 'after' },
  ).lean();
  if (!goal) throw new AppError('NOT_FOUND');
  return toGoal(goal);
}

export async function deleteGoal(userId: Types.ObjectId, id: Types.ObjectId) {
  const { deletedCount } = await DailyGoal.deleteOne({ _id: id, userId });
  if (!deletedCount) throw new AppError('NOT_FOUND');
}
