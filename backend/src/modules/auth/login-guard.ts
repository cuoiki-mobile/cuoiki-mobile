import { LOGIN_COUNTER_TTL_MS, LOGIN_LOCK_MS, LOGIN_MAX_FAILS } from '../../config/constants.js';
import { isDuplicateKey } from '../../lib/db.js';
import { AppError } from '../../lib/errors.js';
import { LoginAttempt } from '../../models/index.js';

const lockedError = (until: Date, now: Date) =>
  new AppError('ACCOUNT_LOCKED', {
    retryAfterSec: Math.max(1, Math.ceil((until.getTime() - now.getTime()) / 1000)),
  });

/**
 * BR-10. Ghi nhận một lần thử TRƯỚC khi so mật khẩu, đăng nhập đúng thì xóa đi. Nếu đếm sau, nhiều
 * request gửi cùng lúc đều lọt qua trước khi bộ đếm kịp tăng.
 *
 * Trả về lỗi cần báo nếu lần thử này sai mật khẩu.
 */
export async function reserveLoginTry(email: string, now = new Date()): Promise<AppError> {
  const locked = { $gt: ['$lockUntil', now] };
  const stale = { $or: [{ $ne: [{ $ifNull: ['$lockUntil', null] }, null] }, { $lte: ['$expiresAt', now] }] };
  const update = [
    {
      $set: {
        failCount: {
          $cond: [locked, '$failCount', { $cond: [stale, 1, { $add: [{ $ifNull: ['$failCount', 0] }, 1] }] }],
        },
        wasLocked: locked,
      },
    },
    {
      $set: {
        lockUntil: {
          $cond: [
            '$wasLocked',
            '$lockUntil',
            {
              $cond: [
                { $gte: ['$failCount', LOGIN_MAX_FAILS] },
                new Date(now.getTime() + LOGIN_LOCK_MS),
                null,
              ],
            },
          ],
        },
        expiresAt: { $cond: ['$wasLocked', '$expiresAt', new Date(now.getTime() + LOGIN_COUNTER_TTL_MS)] },
      },
    },
    { $unset: 'wasLocked' },
  ];
  const run = () =>
    LoginAttempt.findOneAndUpdate({ email }, update, {
      upsert: true,
      returnDocument: 'before',
      updatePipeline: true,
    }).lean();
  const before = await run().catch((error: unknown) => {
    if (isDuplicateKey(error)) return run(); // hai request đầu tiên cùng tạo bộ đếm
    throw error;
  });

  if (before?.lockUntil && before.lockUntil > now) throw lockedError(before.lockUntil, now);
  const restarted = !before || before.lockUntil !== null || before.expiresAt <= now;
  const tries = restarted ? 1 : before.failCount + 1;
  return tries >= LOGIN_MAX_FAILS
    ? lockedError(new Date(now.getTime() + LOGIN_LOCK_MS), now)
    : new AppError('INVALID_CREDENTIALS');
}

export const clearLoginTries = (email: string) => LoginAttempt.deleteOne({ email });
