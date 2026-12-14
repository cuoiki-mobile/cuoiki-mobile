import type { Request, RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

const MINUTE = 60_000;

/** Đếm trong bộ nhớ: đủ dùng khi chạy một server. */
function limiter(windowMs: number, limit: number): RequestHandler {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, _res, next) => {
      const { resetTime } = (req as Request & { rateLimit: { resetTime?: Date } }).rateLimit;
      const waitMs = resetTime ? resetTime.getTime() - Date.now() : windowMs;
      next(new AppError('RATE_LIMITED', { retryAfterSec: Math.max(1, Math.ceil(waitMs / 1000)) }));
    },
  });
}

export const globalLimiter = limiter(MINUTE, env.RATE_LIMIT_GLOBAL_PER_MIN);
export const authLimiter = limiter(MINUTE, env.RATE_LIMIT_AUTH_PER_MIN);
export const feedbackLimiter = limiter(MINUTE, 10);
