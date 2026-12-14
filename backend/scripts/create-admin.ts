import { newPassword, email as emailSchema } from '../src/modules/auth/auth.schema.js';
import { hashPassword } from '../src/modules/auth/auth.service.js';
import { User } from '../src/models/index.js';
import { run } from './run.js';

// Cách dùng: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run create-admin
// Truyền qua biến môi trường để mật khẩu không nằm trong danh sách tham số của tiến trình.
await run(async () => {
  const email = emailSchema.safeParse(process.env.ADMIN_EMAIL);
  if (!email.success) throw new Error('Cần biến ADMIN_EMAIL là một email hợp lệ.');
  const promoted = await User.findOneAndUpdate({ email: email.data }, { role: 'admin' }).lean();
  if (promoted) {
    console.log(`${email.data} đã có tài khoản, đã chuyển thành quản trị. Mật khẩu giữ nguyên.`);
    return;
  }
  const password = newPassword.safeParse(process.env.ADMIN_PASSWORD);
  if (!password.success) throw new Error('Cần biến ADMIN_PASSWORD: tối thiểu 8 ký tự, gồm chữ và số.');
  await User.create({
    email: email.data,
    passwordHash: await hashPassword(password.data),
    displayName: 'Quản trị viên',
    role: 'admin',
  });
  console.log(`Đã tạo tài khoản quản trị ${email.data}.`);
});
