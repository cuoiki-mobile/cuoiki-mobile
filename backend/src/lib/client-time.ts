import { diffDays, isDate, utcDate, vietnamDate } from './date.js';

export interface ResolvedTime {
  at: Date;
  localDate: string;
  /** Giờ app gửi nằm ở tương lai nên đã đổi sang giờ server. */
  clamped: boolean;
}

/**
 * Đổi giờ do app gửi thành giờ dùng được. Mỗi lô dùng một đối tượng, và phải gọi theo thứ tự giờ gốc
 * tăng dần: các bản ghi bị đổi sang giờ server cách nhau 1 ms nên vẫn giữ đúng thứ tự.
 */
export class ClientClock {
  private clampedCount = 0;

  constructor(private readonly now = new Date()) {}

  /** Trả `null` khi `localDate` sai hoặc lệch quá 1 ngày so với thời điểm làm. */
  resolve(clientAt: Date, localDate: string): ResolvedTime | null {
    if (!isDate(localDate)) return null;
    const clamped = clientAt > this.now;
    const at = clamped ? new Date(this.now.getTime() + this.clampedCount++) : clientAt;
    if (Math.abs(diffDays(utcDate(at), localDate)) <= 1) return { at, localDate, clamped };
    return clamped ? { at, localDate: vietnamDate(this.now), clamped } : null;
  }
}

export interface ReplayState {
  lastAt: Date | null;
  lastClientAt: Date | null;
  resetAt?: Date | null;
  /** Giờ gốc của các lần gửi từng bị đổi sang giờ server. */
  clampedTimes: Date[];
}

const MAX_CLAMPED_TIMES = 20;
const same = (a: Date | null, b: Date) => a?.getTime() === b.getTime();

/**
 * Quyết định có nhận một lần gửi hay không. Trả `null` nếu là gửi lặp hoặc bản cũ, ngược lại trả phần
 * trạng thái mới cần lưu.
 *
 * Giờ bị đổi sang giờ server thì không so sánh được để nhận ra gửi lặp. Chỉ nhớ giờ gốc gần nhất cũng
 * chưa đủ: một lô trả lời cùng câu hai lần, gửi lại, thì lần đầu khác giờ gốc gần nhất nên sẽ được tính
 * lại. Vì vậy phải nhớ vài giờ gốc.
 */
export function acceptReplay(state: ReplayState | undefined, clientAt: Date, time: ResolvedTime) {
  if (state) {
    if (same(state.lastClientAt, clientAt) || state.clampedTimes.some((t) => same(t, clientAt))) return null;
  }
  const floor = Math.max(state?.lastAt?.getTime() ?? 0, state?.resetAt?.getTime() ?? 0);
  let at = time.at;
  if (at.getTime() <= floor) {
    if (!time.clamped) return null;
    at = new Date(floor + 1);
  }
  const previous = state?.clampedTimes ?? [];
  return {
    at,
    clientAt,
    clampedTimes: time.clamped ? [...previous, clientAt].slice(-MAX_CLAMPED_TIMES) : previous,
  };
}
