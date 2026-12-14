import { describe, expect, it } from 'vitest';
import { addDays, isDate, weekOf } from '../src/lib/date.js';
import { acceptReplay, ClientClock } from '../src/lib/client-time.js';
import { normalizeText } from '../src/lib/text.js';
import { computeStreak, toLevel } from '../src/modules/activity/stats.js';
import { summarize, toScores } from '../src/modules/attempts/scoring.js';
import { questionErrors, structureErrors } from '../src/modules/exams/structure.js';
import { scheduleReview } from '../src/modules/vocab/schedule.js';
import { FULL_TEST_STRUCTURE } from '../src/config/constants.js';
import type { Label } from '../src/models/index.js';

describe('ngày', () => {
  it('nhận đúng ngày có thật', () => {
    expect(isDate('2028-02-29')).toBe(true);
    for (const bad of ['2026-02-29', '2026-13-01', '2026-1-1', 'hôm nay']) expect(isDate(bad)).toBe(false);
  });

  it('tuần bắt đầu từ thứ Hai', () => {
    expect(weekOf('2026-12-14')[0]).toBe('2026-12-14'); // thứ Hai
    expect(weekOf('2026-12-13')).toEqual([7, 8, 9, 10, 11, 12, 13].map((d) => addDays('2026-12-01', d - 1)));
  });
});

describe('streak (BR-14)', () => {
  const days = (...list: string[]) => new Set(list);
  it('tính cả hôm nay', () => expect(computeStreak(days('2026-12-13', '2026-12-14'), '2026-12-14')).toBe(2));
  it('qua 00:00 mà chưa học thì vẫn giữ', () =>
    expect(computeStreak(days('2026-12-13', '2026-12-14'), '2026-12-15')).toBe(2));
  it('bỏ trọn một ngày thì về 0', () =>
    expect(computeStreak(days('2026-12-13', '2026-12-14'), '2026-12-16')).toBe(0));
  it('đi qua cuối năm và có khoảng trống', () =>
    expect(computeStreak(days('2026-12-29', '2026-12-31', '2027-01-01'), '2027-01-01')).toBe(2));
  it('tài khoản mới là 0', () => expect(computeStreak(days(), '2026-12-14')).toBe(0));
});

it('mỗi 500 XP lên một Level', () => {
  expect(toLevel(0)).toMatchObject({ level: 1, xpInLevel: 0 });
  expect(toLevel(499)).toMatchObject({ level: 1, xpInLevel: 499 });
  expect(toLevel(500)).toMatchObject({ level: 2, xpInLevel: 0 });
});

describe('lịch ôn (BR-16)', () => {
  it('thuộc liên tiếp đi đủ 1, 3, 7, 14, 30 ngày rồi giữ ở mức 5', () => {
    let level: number | null = null;
    const gaps = [1, 3, 7, 14, 30, 30].map((days) => {
      const next = scheduleReview(level, true, '2026-01-01');
      level = next.boxLevel;
      return next.nextReview === addDays('2026-01-01', days);
    });
    expect(gaps).toEqual([true, true, true, true, true, true]);
    expect(level).toBe(5);
  });

  it('chưa thuộc thì về mức 1', () => {
    for (const level of [null, 1, 4, 5]) {
      expect(scheduleReview(level, false, '2026-12-31')).toEqual({ boxLevel: 1, nextReview: '2027-01-01' });
    }
  });
});

describe('chấm điểm (BR-02)', () => {
  const build = (parts: number[], pick: (i: number) => boolean | null) => {
    let i = 0;
    return parts.flatMap((partNo) =>
      Array.from({ length: FULL_TEST_STRUCTURE[partNo]! }, () => {
        const result = pick(i++);
        return { partNo, chosen: (result === null ? null : 'A') as Label | null, isCorrect: result === true };
      }),
    );
  };
  const full = [1, 2, 3, 4, 5, 6, 7];
  const score = (answers: ReturnType<typeof build>) => {
    const summary = summarize(answers);
    return { ...summary, ...toScores(summary) };
  };

  it('bài trống', () =>
    expect(score(build(full, () => null))).toMatchObject({
      correct: 0,
      wrong: 0,
      blank: 200,
      scoreListening: 5,
      scoreReading: 5,
      scoreTotal: 10,
    }));
  it('đúng hết', () =>
    expect(score(build(full, () => true))).toMatchObject({ correct: 200, blank: 0, scoreTotal: 990 }));
  it('có câu bỏ trống', () => {
    const result = score(build(full, (i) => (i < 10 ? null : i % 2 === 0)));
    expect(result).toMatchObject({ correct: 95, wrong: 95, blank: 10 });
    expect(result.byPart.reduce((sum, part) => sum + part.correct, 0)).toBe(95);
  });
  it('đề 100 câu Đọc không có tổng điểm', () =>
    expect(score(build([5, 6, 7], () => true))).toMatchObject({
      scoreListening: null,
      scoreReading: 495,
      scoreTotal: null,
    }));
});

describe('giờ do app gửi', () => {
  const now = new Date('2026-12-14T03:00:00Z');
  it('giờ tương lai đổi sang giờ server, cách nhau 1 ms', () => {
    const clock = new ClientClock(now);
    const first = clock.resolve(new Date('2026-12-14T05:00:00Z'), '2026-12-14')!;
    const second = clock.resolve(new Date('2026-12-14T05:01:00Z'), '2026-12-14')!;
    expect(first).toMatchObject({ at: now, clamped: true });
    expect(second.at.getTime() - first.at.getTime()).toBe(1);
  });
  it('từ chối localDate lệch quá 1 ngày, trừ khi đồng hồ máy chạy nhanh', () => {
    const clock = new ClientClock(now);
    expect(clock.resolve(new Date('2026-12-10T05:00:00Z'), '2026-12-12')).toBeNull();
    expect(clock.resolve(new Date('2026-12-10T05:00:00Z'), '2026-12-11')).not.toBeNull();
    expect(clock.resolve(new Date('2027-01-10T05:00:00Z'), '2027-01-10')).toMatchObject({
      localDate: '2026-12-14',
    });
  });
  it('bản cũ hơn và bản trùng bị bỏ qua', () => {
    const at = (time: string) => new Date(`2026-12-14T${time}Z`);
    const time = (value: string) => ({ at: at(value), localDate: '2026-12-14', clamped: false });
    const state = { lastAt: at('02:00:00'), lastClientAt: at('02:00:00'), clampedTimes: [] };
    expect(acceptReplay(state, at('02:00:00'), time('02:00:00'))).toBeNull();
    expect(acceptReplay(state, at('01:00:00'), time('01:00:00'))).toBeNull();
    expect(acceptReplay({ ...state, resetAt: at('02:30:00') }, at('02:10:00'), time('02:10:00'))).toBeNull();
    expect(acceptReplay(state, at('02:10:00'), time('02:10:00'))).not.toBeNull();
  });
});

describe('cấu trúc đề', () => {
  const options = (count: number) =>
    (['A', 'B', 'C', 'D'] as const).slice(0, count).map((label) => ({ label, text: 'x' }));
  const base = { content: 'x', correctOption: 'A' as Label };
  it('Part 2 có 3 phương án, Part khác có 4 (BR-01)', () => {
    expect(questionErrors({ ...base, partNo: 2, options: options(3) })).toEqual([]);
    expect(questionErrors({ ...base, partNo: 2, options: options(4) })).toHaveLength(1);
    expect(questionErrors({ ...base, partNo: 5, options: options(3) })).toHaveLength(1);
    expect(questionErrors({ ...base, partNo: null, options: options(4) })).toEqual([]);
    expect(
      questionErrors({ ...base, correctOption: 'D', partNo: 2, options: options(3) }).length,
    ).toBeGreaterThan(0);
  });
  it('đề đầy đủ phải đúng BR-18', () => {
    const parts = Object.entries(FULL_TEST_STRUCTURE).map(([partNo, questionCount]) => ({
      partNo: Number(partNo),
      questionCount,
    }));
    expect(structureErrors({ type: 'full', parts, totalQuestions: 200 })).toEqual([]);
    expect(structureErrors({ type: 'full', parts: parts.slice(1), totalQuestions: 194 })).toHaveLength(1);
  });
});

it('bỏ dấu tiếng Việt khi tìm', () => expect(normalizeText('  Đề  Thi SỐ 1 ')).toBe('de thi so 1'));
