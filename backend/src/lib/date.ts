const DAY_MS = 24 * 60 * 60 * 1000;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Các hàm dưới đây làm việc với ngày dạng `YYYY-MM-DD`. */
const toMs = (date: string) => Date.parse(`${date}T00:00:00Z`);

export const utcDate = (at: Date) => at.toISOString().slice(0, 10);
export const vietnamDate = (at: Date = new Date()) => utcDate(new Date(at.getTime() + VN_OFFSET_MS));

export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = toMs(value);
  return !Number.isNaN(ms) && utcDate(new Date(ms)) === value;
}

export const addDays = (date: string, days: number) => utcDate(new Date(toMs(date) + days * DAY_MS));
export const diffDays = (from: string, to: string) => Math.round((toMs(to) - toMs(from)) / DAY_MS);

/** Bảy ngày từ thứ Hai đến Chủ nhật của tuần chứa `date`. */
export function weekOf(date: string): string[] {
  const weekday = (new Date(toMs(date)).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => addDays(date, i - weekday));
}
