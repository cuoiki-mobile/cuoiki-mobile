import { env } from '../config/env.js';
import { z } from './zod.js';

/** Tệp của server lưu trong DB dạng `/uploads/<tên>`, để đổi tên miền không làm hỏng link. */
export const UPLOAD_PATH = '/uploads/';
const ownFile = /^\/uploads\/[\w-]+\.\w+$/;

export const publicBase = env.PUBLIC_URL ?? `http://localhost:${env.PORT}`;
const ownOrigin = new URL(publicBase).origin;

/** Link đầy đủ trả cho app và web. Link ngoài (ví dụ YouTube) giữ nguyên. */
export const toPublicUrl = (stored: string) => (stored.startsWith('/') ? publicBase + stored : stored);
export const toPublicUrlOrNull = (stored: string | null) => stored && toPublicUrl(stored);

/** Nhận link ngoài, đường dẫn `/uploads/...`, hoặc link đầy đủ của chính server (lưu lại dạng đường dẫn). */
export const mediaUrl = z
  .string()
  .trim()
  .max(1000)
  .transform((value, ctx) => {
    if (ownFile.test(value)) return value;
    const url = URL.canParse(value) ? new URL(value) : null;
    if (!url || !/^https?:$/.test(url.protocol)) {
      ctx.addIssue({
        code: 'custom',
        message: 'Cần link http(s) hoặc đường dẫn /uploads/... nhận từ POST /admin/media',
      });
      return z.NEVER;
    }
    return url.origin === ownOrigin && ownFile.test(url.pathname) ? url.pathname : value;
  })
  .openapi({ type: 'string', example: '/uploads/3f2a9c1e-5b7d-4e8f-a1b2-c3d4e5f6a7b8.mp3' });
