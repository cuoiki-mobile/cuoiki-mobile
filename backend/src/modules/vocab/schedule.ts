import { REVIEW_INTERVALS } from '../../config/constants.js';
import { addDays } from '../../lib/date.js';

/** BR-16: thuộc thì lên một mức, chưa thuộc thì về mức 1. Từ mới thuộc ngay cũng bắt đầu từ mức 1. */
export function scheduleReview(boxLevel: number | null, known: boolean, reviewedOn: string) {
  const next = known ? Math.min((boxLevel ?? 0) + 1, REVIEW_INTERVALS.length) : 1;
  return { boxLevel: next, nextReview: addDays(reviewedOn, REVIEW_INTERVALS[next - 1]!) };
}
