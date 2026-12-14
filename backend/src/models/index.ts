import type { Model } from 'mongoose';
import * as account from './account.js';
import * as activity from './activity.js';
import * as content from './content.js';
import * as learning from './learning.js';

export * from './account.js';
export * from './activity.js';
export * from './content.js';
export * from './learning.js';

export const models = [account, activity, content, learning].flatMap((module) =>
  Object.values(module),
) as unknown as Model<{ userId?: unknown }>[];

/** Các collection có `userId`, phải xóa hết khi người dùng xóa tài khoản. */
export const userOwnedModels = models.filter((model) => model.schema.path('userId'));
