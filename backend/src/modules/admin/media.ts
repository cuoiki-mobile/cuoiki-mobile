import type { RequestHandler } from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { MEDIA_MAX_BYTES } from '../../config/constants.js';
import { env } from '../../config/env.js';
import { invalid } from '../../lib/errors.js';
import { toPublicUrl, UPLOAD_PATH } from '../../lib/media-url.js';

export const UPLOAD_DIR = path.resolve(env.UPLOAD_DIR);

const FORMATS = {
  'image/jpeg': { type: 'image', extension: 'jpg' },
  'image/png': { type: 'image', extension: 'png' },
  'image/webp': { type: 'image', extension: 'webp' },
  'audio/mpeg': { type: 'audio', extension: 'mp3' },
  'audio/mp4': { type: 'audio', extension: 'm4a' },
  'audio/x-m4a': { type: 'audio', extension: 'm4a' },
} as const;

const parseForm = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MEDIA_MAX_BYTES, files: 1 },
}).single('file');

/** Form hỏng hay tệp quá lớn đều là lỗi của dữ liệu gửi lên, không phải lỗi máy chủ. */
export const receiveFile: RequestHandler = (req, res, next) => {
  parseForm(req, res, (error: unknown) => {
    next(error ? invalid({ path: 'file', message: (error as Error).message }) : undefined);
  });
};

/** Lưu vào ổ đĩa của server. Tên tệp là UUID, không dùng tên gốc người gửi. */
export async function saveMedia(file: Express.Multer.File | undefined) {
  if (!file) throw invalid({ path: 'file', message: 'Thiếu tệp' });
  const format = FORMATS[file.mimetype as keyof typeof FORMATS];
  if (!format) throw invalid({ path: 'file', message: 'Chỉ nhận ảnh JPG, PNG, WebP và audio MP3, M4A' });
  const name = `${randomUUID()}.${format.extension}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return { url: toPublicUrl(UPLOAD_PATH + name), bytes: file.size, type: format.type };
}
