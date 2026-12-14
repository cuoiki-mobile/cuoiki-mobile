import bcrypt from 'bcrypt';
import type { Types } from 'mongoose';
import { inTransaction } from '../../lib/db.js';
import { AppError } from '../../lib/errors.js';
import type { AuthUser } from '../../middleware/auth.js';
import { LoginAttempt, RefreshToken, User, userOwnedModels, Vocabulary } from '../../models/index.js';
import { hashPassword } from '../auth/auth.service.js';
import { toMe } from './users.schema.js';

export async function updateUser(userId: Types.ObjectId, fields: Record<string, unknown>) {
  const user = await User.findByIdAndUpdate(userId, { $set: fields }, { returnDocument: 'after' }).lean();
  if (!user) throw new AppError('SESSION_EXPIRED');
  return toMe(user);
}

async function checkPassword(user: AuthUser, password: string) {
  if (!(await bcrypt.compare(password, user.passwordHash))) throw new AppError('WRONG_PASSWORD');
}

export async function changePassword(user: AuthUser, oldPassword: string, newPassword: string) {
  await checkPassword(user, oldPassword);
  const passwordHash = await hashPassword(newPassword);
  await inTransaction(async (session) => {
    await User.updateOne({ _id: user._id }, { passwordHash }, { session });
    await RefreshToken.deleteMany({ userId: user._id, sessionId: { $ne: user.sessionId } }, { session });
  });
}

/** NFR-04 */
export async function deleteAccount(user: AuthUser, password: string) {
  await checkPassword(user, password);
  await inTransaction(async (session) => {
    await User.deleteOne({ _id: user._id }, { session });
    for (const model of userOwnedModels) await model.deleteMany({ userId: user._id }, { session });
    await Vocabulary.deleteMany({ ownerId: user._id }, { session });
    await LoginAttempt.deleteOne({ email: user.email }, { session });
  });
}
