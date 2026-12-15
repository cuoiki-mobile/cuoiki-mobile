import { existsSync } from 'node:fs';
import { z } from 'zod';

if (process.env.NODE_ENV !== 'test' && existsSync('.env')) process.loadEnvFile('.env');

/** Dòng "KEY=" trong file .env nghĩa là chưa đặt. */
const optionalText = z
  .string()
  .optional()
  .transform((value) => value || undefined);

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(0).max(65535).default(3000),
    MONGODB_URI: z
      .string()
      .regex(/^mongodb(\+srv)?:\/\//, 'phải bắt đầu bằng mongodb:// hoặc mongodb+srv://'),
    JWT_SECRET: z.string().min(32, 'cần ít nhất 32 ký tự'),
    BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),
    /** Địa chỉ server nhìn từ app, dùng để tạo link tải ảnh, audio. */
    PUBLIC_URL: optionalText.pipe(z.url({ protocol: /^https?$/ }).optional()),
    /** Thư mục lưu ảnh, audio tải lên. */
    UPLOAD_DIR: z.string().default('uploads'),
    CORS_ORIGINS: z
      .string()
      .default('')
      .transform((value) =>
        value
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
      ),
    /** Số proxy đứng trước server. Đặt sai thì giới hạn theo IP mất tác dụng. */
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    RATE_LIMIT_GLOBAL_PER_MIN: z.coerce.number().int().positive().default(600),
    RATE_LIMIT_AUTH_PER_MIN: z.coerce.number().int().positive().default(60),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'silent']).default('info'),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && !env.PUBLIC_URL) {
      ctx.addIssue({ code: 'custom', path: ['PUBLIC_URL'], message: 'bắt buộc khi chạy production' });
    }
  });

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Biến môi trường chưa đúng, xem file .env.example:');
  for (const issue of parsed.error.issues) console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}

export const env = parsed.data;
