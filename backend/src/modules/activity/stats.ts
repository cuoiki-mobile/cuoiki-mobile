import { XP_PER_LEVEL } from '../../config/constants.js';
import { addDays } from '../../lib/date.js';
import type { ActivityCounters } from '../../models/index.js';

/** BR-14: có ít nhất một câu, một thẻ hoặc một bài thi. Chỉ mở app thì chưa tính. */
export const isActiveDay = (day: Pick<ActivityCounters, 'questionsDone' | 'cardsDone' | 'examsDone'>) =>
  day.questionsDone + day.cardsDone + day.examsDone >= 1;

/** Số ngày học liên tiếp tính đến hôm nay, hoặc đến hôm qua nếu hôm nay chưa học. */
export function computeStreak(activeDates: ReadonlySet<string>, today: string): number {
  let day = activeDates.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (activeDates.has(day)) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}

export const toLevel = (totalXp: number) => ({
  total: totalXp,
  level: Math.floor(totalXp / XP_PER_LEVEL) + 1,
  xpInLevel: totalXp % XP_PER_LEVEL,
  xpPerLevel: XP_PER_LEVEL,
});
