import bcrypt from 'bcrypt';
import { env } from '../../config/env.js';
import { isDuplicateKey } from '../../lib/db.js';
import { AppError } from '../../lib/errors.js';
import { User } from '../../models/index.js';
import { toMe } from '../users/users.schema.js';
import { clearLoginTries, reserveLoginTry } from './login-guard.js';
import { issueTokens } from './tokens.js';

export const hashPassword = (password: string) => bcrypt.hash(password, env.BCRYPT_ROUNDS);

/** So với một bản băm giả khi email không tồn tại, để thời gian phản hồi không tiết lộ điều đó. */
const dummyHash = hashPassword('không ai dùng mật khẩu này');

export async function register(input: { email: string; password: string; displayName?: string }) {
  const passwordHash = await hashPassword(input.password);
  try {
    const user = await User.create({
      email: input.email,
      passwordHash,
      displayName: input.displayName ?? input.email.split('@')[0]!.slice(0, 60),
    });
    return { ...(await issueTokens(user._id)), user: toMe(user.toObject()) };
  } catch (error) {
    if (isDuplicateKey(error)) throw new AppError('EMAIL_EXISTS');
    throw error;
  }
}

export async function login({ email, password }: { email: string; password: string }) {
  const failure = await reserveLoginTry(email);
  const user = await User.findOne({ email }).lean();
  const matched = await bcrypt.compare(password, user?.passwordHash ?? (await dummyHash));
  if (!user || !matched) throw failure;
  await clearLoginTries(email);
  if (user.status === 'locked') throw new AppError('ACCOUNT_DISABLED');
  return { ...(await issueTokens(user._id)), user: toMe(user) };
}
