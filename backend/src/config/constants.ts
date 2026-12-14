export const ACCESS_TOKEN_TTL_SEC = 15 * 60;
export const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;
/** Refresh token đã dùng vẫn được nhận thêm một lúc, phòng khi app rớt mạng trước lúc nhận token mới. */
export const REFRESH_REUSE_GRACE_MS = 60 * 1000;

export const LOGIN_MAX_FAILS = 5;
export const LOGIN_LOCK_MS = 5 * 60 * 1000;
export const LOGIN_COUNTER_TTL_MS = 24 * 60 * 60 * 1000;

/** BR-17 */
export const XP_PER_CORRECT = 10;
export const XP_PER_LEVEL = 500;

/** BR-16: số ngày chờ ôn lại ứng với boxLevel 1-5. */
export const REVIEW_INTERVALS = [1, 3, 7, 14, 30] as const;

export const STUDY_GOAL_SECONDS = 30 * 60;

/** Part có ít hơn số câu này thì chưa đủ dữ liệu để gọi là yếu. */
export const WEAK_PART_MIN_ANSWERS = 5;

/** BR-18 */
export const FULL_TEST_STRUCTURE: Record<number, number> = { 1: 6, 2: 25, 3: 39, 4: 30, 5: 30, 6: 16, 7: 54 };
export const SECTION_QUESTIONS = 100;
export const LISTENING_PARTS = [1, 2, 3, 4];
export const READING_PARTS = [5, 6, 7];

/** BR-03 */
export const DEFAULT_DURATION_MIN = { full: 120, reading: 75, listening: 45 } as const;

export const RANDOM_GRAMMAR_COUNT = 10;
export const MATCHING_PAIRS = 8;
export const MEDIA_MAX_BYTES = 30 * 1024 * 1024;
