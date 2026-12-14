import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import { ACCESS_TOKEN_TTL_SEC } from '../config/constants.js';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';
import { RefreshToken, User, type IUser } from '../models/index.js';

export interface AuthUser extends IUser {
  sessionId: string;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
    valid?: { params: unknown; query: unknown; body: unknown };
  }
}

export const signAccessToken = (userId: Types.ObjectId, sessionId: string) =>
  jwt.sign({ sid: sessionId }, env.JWT_SECRET, {
    algorithm: 'HS256',
    subject: userId.toString(),
    expiresIn: ACCESS_TOKEN_TTL_SEC,
  });

function verify(token: string) {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof payload === 'object' && payload.sub && typeof payload.sid === 'string') {
      return { userId: new Types.ObjectId(payload.sub), sessionId: payload.sid };
    }
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) throw new AppError('TOKEN_EXPIRED');
  }
  throw new AppError('SESSION_EXPIRED');
}

export function authenticate(access: 'optional' | 'user' | 'admin'): RequestHandler {
  return async (req, _res, next) => {
    const header = req.headers.authorization;
    if (!header) {
      if (access !== 'optional') throw new AppError('SESSION_EXPIRED');
      return next();
    }
    const token = /^Bearer (\S+)$/i.exec(header)?.[1];
    if (!token) throw new AppError('SESSION_EXPIRED');
    const { userId, sessionId } = verify(token);

    // Đọc DB mỗi request để khóa tài khoản, đổi mật khẩu và đăng xuất có tác dụng ngay.
    const [user, session] = await Promise.all([
      User.findById(userId).lean(),
      RefreshToken.exists({ sessionId, userId }),
    ]);
    if (!user || !session) throw new AppError('SESSION_EXPIRED');
    if (user.status === 'locked') throw new AppError('ACCOUNT_DISABLED');
    if (access === 'admin' && user.role !== 'admin') throw new AppError('FORBIDDEN');
    req.user = { ...user, sessionId };
    next();
  };
}
