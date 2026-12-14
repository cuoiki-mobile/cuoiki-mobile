import { ApiRouter, ok, okResponse } from '../../lib/route.js';
import { z } from '../../lib/zod.js';
import { authLimiter } from '../../middleware/rate-limit.js';
import { anyPassword, newPassword } from '../auth/auth.schema.js';
import { meDto, profileBody, settingsBody, toMe } from './users.schema.js';
import * as service from './users.service.js';

const api = new ApiRouter('Tài khoản');

api.add('get', '/me', { access: 'user', summary: 'Hồ sơ, mục tiêu, cài đặt', response: meDto }, ({ user }) =>
  toMe(user),
);

api.add(
  'patch',
  '/me',
  { access: 'user', summary: 'Sửa tên, mục tiêu điểm, ngày đích', body: profileBody, response: meDto },
  ({ user, body }) => service.updateUser(user._id, body),
);

api.add(
  'patch',
  '/me/settings',
  { access: 'user', summary: 'Sửa cài đặt, chỉ gửi mục cần đổi', body: settingsBody, response: meDto },
  ({ user, body }) => {
    const entries = Object.entries(body).map(([key, value]) => [`settings.${key}`, value]);
    return service.updateUser(user._id, Object.fromEntries(entries));
  },
);

api.add(
  'post',
  '/me/change-password',
  {
    access: 'user',
    summary: 'Đổi mật khẩu, hủy các phiên khác',
    body: z.object({ oldPassword: anyPassword, newPassword }),
    response: okResponse,
    before: [authLimiter],
  },
  async ({ user, body }) => {
    await service.changePassword(user, body.oldPassword, body.newPassword);
    return ok;
  },
);

api.add(
  'delete',
  '/me',
  {
    access: 'user',
    summary: 'Xóa tài khoản và toàn bộ dữ liệu',
    body: z.object({ password: anyPassword }),
    response: okResponse,
    before: [authLimiter],
  },
  async ({ user, body }) => {
    await service.deleteAccount(user, body.password);
    return ok;
  },
);

export default api.router;
