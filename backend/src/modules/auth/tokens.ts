import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { Types } from 'mongoose';
import {
  ACCESS_TOKEN_TTL_SEC,
  REFRESH_REUSE_GRACE_MS,
  REFRESH_TOKEN_TTL_MS,
} from '../../config/constants.js';
import { AppError } from '../../lib/errors.js';
import { signAccessToken } from '../../middleware/auth.js';
import { RefreshToken, User } from '../../models/index.js';

/** Token ngẫu nhiên 256 bit nên băm thường là đủ, không cần bcrypt. */
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export async function issueTokens(
  userId: Types.ObjectId,
  sessionId: string = randomUUID(),
  expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
) {
  const refreshToken = randomBytes(32).toString('base64url');
  await RefreshToken.create({ userId, sessionId, tokenHash: hashToken(refreshToken), expiresAt });
  return {
    accessToken: signAccessToken(userId, sessionId),
    refreshToken,
    accessTokenExpiresInSec: ACCESS_TOKEN_TTL_SEC,
    refreshTokenExpiresAt: expiresAt,
  };
}

export async function rotateTokens(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  const now = new Date();
  // Chỉ lần dùng đầu ghi được usedAt; các lần sau đọc lại để xem còn trong 60 giây hay không.
  const token =
    (await RefreshToken.findOneAndUpdate({ tokenHash, usedAt: null }, { usedAt: now }).lean()) ??
    (await RefreshToken.findOne({ tokenHash }).lean());
  if (!token || token.expiresAt <= now) throw new AppError('SESSION_EXPIRED');
  if (token.usedAt && now.getTime() - token.usedAt.getTime() > REFRESH_REUSE_GRACE_MS) {
    // Token cũ xuất hiện lại sau khi đã đổi: có thể bị lộ, nên hủy cả phiên.
    await RefreshToken.deleteMany({ sessionId: token.sessionId });
    throw new AppError('SESSION_EXPIRED');
  }
  const user = await User.findById(token.userId, { status: 1 }).lean();
  if (!user) throw new AppError('SESSION_EXPIRED');
  if (user.status === 'locked') throw new AppError('ACCOUNT_DISABLED');
  const tokens = await issueTokens(token.userId, token.sessionId, token.expiresAt);
  // Phiên có thể vừa bị hủy (đăng xuất, đổi mật khẩu) trước lúc token mới được ghi. Token cũ mất nghĩa là
  // phiên đã bị hủy, nên phải bỏ luôn token mới.
  if (!(await RefreshToken.exists({ _id: token._id }))) {
    await RefreshToken.deleteMany({ sessionId: token.sessionId });
    throw new AppError('SESSION_EXPIRED');
  }
  return tokens;
}

export async function revokeSessionOf(refreshToken: string) {
  const token = await RefreshToken.findOne({ tokenHash: hashToken(refreshToken) }).lean();
  if (token) await RefreshToken.deleteMany({ sessionId: token.sessionId });
}
