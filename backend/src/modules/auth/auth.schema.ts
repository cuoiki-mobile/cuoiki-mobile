import { dateTimeOut } from '../../lib/dto.js';
import { z } from '../../lib/zod.js';
import { meDto } from '../users/users.schema.js';

export const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email('Email không đúng định dạng'))
  .openapi({ type: 'string', format: 'email', example: 'hocvien@example.com' });

/** BR-07. bcrypt chỉ dùng 72 byte đầu nên không nhận mật khẩu dài hơn. */
export const newPassword = z
  .string()
  .refine(
    (value) => value.length >= 8 && /\p{L}/u.test(value) && /\d/.test(value),
    'Mật khẩu cần tối thiểu 8 ký tự, gồm chữ và số',
  )
  .refine((value) => Buffer.byteLength(value) <= 72, 'Mật khẩu quá dài')
  .openapi({ type: 'string', format: 'password', minLength: 8, example: 'Abc12345' });

export const anyPassword = z.string().min(1).max(200).openapi({ format: 'password' });
export const displayName = z.string().trim().min(1).max(60);

export const registerBody = z.object({
  email,
  password: newPassword,
  displayName: displayName.optional().openapi({ description: 'Bỏ trống thì lấy phần trước @ của email' }),
});
export const loginBody = z.object({ email, password: anyPassword });
export const refreshBody = z.object({ refreshToken: z.string().min(1).max(200) });

const tokenShape = {
  accessToken: z.string(),
  refreshToken: z.string(),
  accessTokenExpiresInSec: z.number(),
  refreshTokenExpiresAt: dateTimeOut,
};
export const tokensDto = z.strictObject(tokenShape).openapi('Tokens');
export const sessionDto = z.strictObject({ ...tokenShape, user: meDto }).openapi('Session');
