import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { Types } from 'mongoose';
import { z } from 'zod';
import { isDate, vietnamDate } from './date.js';

extendZodWithOpenApi(z);
export { z };

export const objectId = z
  .string()
  .regex(/^[0-9a-f]{24}$/i, 'id không hợp lệ')
  .transform((value) => new Types.ObjectId(value))
  .openapi({ type: 'string', example: '665f0c2a9d1e4b0012345678' });

export const uuid = z
  .guid()
  .transform((value) => value.toLowerCase())
  .openapi({ type: 'string', format: 'uuid' });

export const localDate = z
  .string()
  .refine(isDate, 'cần dạng YYYY-MM-DD')
  .openapi({ type: 'string', format: 'date', example: '2026-12-13' });

/** Ngày trên máy người dùng. App không gửi thì lấy ngày hiện tại theo giờ Việt Nam. */
export const dateQuery = z.object({
  date: localDate
    .optional()
    .transform((value) => value ?? vietnamDate())
    .openapi({ type: 'string', format: 'date' }),
});

export const dateTime = z.iso
  .datetime({ offset: true })
  .transform((value) => new Date(value))
  .openapi({ type: 'string', format: 'date-time' });

export const idParams = z.object({ id: objectId });

export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type PageQuery = z.output<typeof pageQuery>;

export const skipOf = ({ page, limit }: PageQuery) => (page - 1) * limit;

export const keyword = z.string().trim().max(100).optional();
export const queryFlag = z.enum(['true', 'false']).optional();
export const label = z.enum(['A', 'B', 'C', 'D']);
export const difficulty = z.enum(['easy', 'medium', 'hard']);
export const examType = z.enum(['full', 'reading', 'listening']);
export const partNo = z.number().int().min(1).max(7);
export const partQuery = z.coerce.number().int().min(1).max(7).optional();
