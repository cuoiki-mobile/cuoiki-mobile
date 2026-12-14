import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import type { RequestHandler } from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { MEDIA_MAX_BYTES } from '../../config/constants.js';
import { env } from '../../config/env.js';
import { AppError, invalid } from '../../lib/errors.js';

export const UPLOAD_DIR = path.resolve('uploads');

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

if (env.CLOUDINARY_URL) {
  const { username, password, hostname } = new URL(env.CLOUDINARY_URL);
  cloudinary.config({ api_key: username, api_secret: password, cloud_name: hostname, secure: true });
}

/** Cloudinary xếp audio vào loại `video`, và link trả về hỗ trợ tua (HTTP Range). */
function uploadToCloudinary(buffer: Buffer, type: 'image' | 'audio') {
  return new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { resource_type: type === 'image' ? 'image' : 'video', folder: 'protoeic' },
        (error, result) => (result ? resolve(result) : reject(new Error(error?.message ?? 'Cloudinary lỗi'))),
      )
      .end(buffer);
  });
}

export async function saveMedia(file: Express.Multer.File | undefined, localBaseUrl: string) {
  if (!file) throw invalid({ path: 'file', message: 'Thiếu tệp' });
  const format = FORMATS[file.mimetype as keyof typeof FORMATS];
  if (!format) throw invalid({ path: 'file', message: 'Chỉ nhận ảnh JPG, PNG, WebP và audio MP3, M4A' });

  if (env.CLOUDINARY_URL) {
    const { secure_url, bytes } = await uploadToCloudinary(file.buffer, format.type);
    return { url: secure_url, bytes, type: format.type };
  }
  if (env.NODE_ENV === 'production') {
    throw new AppError('INTERNAL_ERROR', undefined, {
      status: 503,
      message: 'Chưa cấu hình CLOUDINARY_URL.',
    });
  }
  const name = `${randomUUID()}.${format.extension}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return { url: `${localBaseUrl}/uploads/${name}`, bytes: file.size, type: format.type };
}
