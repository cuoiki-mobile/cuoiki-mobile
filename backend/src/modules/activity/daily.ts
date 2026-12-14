import type { ClientSession, Types } from 'mongoose';
import { DailyActivity, type ActivityCounters } from '../../models/index.js';

/** Cộng dồn số liệu theo ngày trong lúc xử lý một lô, rồi ghi một lần. */
export class DailyTotals {
  private readonly days = new Map<string, Partial<ActivityCounters>>();

  add(date: string, counters: Partial<ActivityCounters>) {
    const day = this.days.get(date) ?? {};
    for (const [key, value] of Object.entries(counters) as [keyof ActivityCounters, number][]) {
      day[key] = (day[key] ?? 0) + value;
    }
    this.days.set(date, day);
  }

  async save(userId: Types.ObjectId, session: ClientSession) {
    for (const [date, counters] of this.days) {
      await DailyActivity.updateOne({ userId, date }, { $inc: counters }, { upsert: true, session });
    }
  }
}
