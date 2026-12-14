import type { ErrorRequestHandler, RequestHandler } from 'express';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

export const notFound: RequestHandler = () => {
  throw new AppError('NOT_FOUND');
};

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  // body-parser và express gắn `status` 4xx cho JSON sai cú pháp, body quá lớn, URL mã hóa sai.
  const { status, type } = (error ?? {}) as { status?: number; type?: string };
  if (typeof status === 'number' && status >= 400 && status < 500) {
    const message =
      type === 'entity.too.large' ? 'Dữ liệu gửi lên quá lớn.' : 'Không đọc được dữ liệu gửi lên.';
    return new AppError('VALIDATION_ERROR', { fields: [{ path: 'body', message }] }, { message, status });
  }
  return new AppError('INTERNAL_ERROR');
}

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const appError = toAppError(error);
  if (!(error instanceof AppError) && appError.code === 'INTERNAL_ERROR') {
    if (env.NODE_ENV === 'test') console.error(error);
    logger.error({ err: error, method: req.method, path: req.path }, 'Lỗi không lường trước');
  }
  const retryAfter = appError.details?.retryAfterSec;
  if (typeof retryAfter === 'number') res.setHeader('Retry-After', retryAfter);
  res.status(appError.status).json({
    error: { code: appError.code, message: appError.message, details: appError.details },
  });
};
