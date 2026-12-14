import { ApiRouter, ok, okResponse } from '../../lib/route.js';
import { authLimiter } from '../../middleware/rate-limit.js';
import { loginBody, refreshBody, registerBody, sessionDto, tokensDto } from './auth.schema.js';
import * as service from './auth.service.js';
import { revokeSessionOf, rotateTokens } from './tokens.js';

const api = new ApiRouter('Tài khoản');
const before = [authLimiter];

api.add(
  'post',
  '/auth/register',
  { access: 'guest', summary: 'Đăng ký', body: registerBody, response: sessionDto, status: 201, before },
  ({ body }) => service.register(body),
);

api.add(
  'post',
  '/auth/login',
  { access: 'guest', summary: 'Đăng nhập', body: loginBody, response: sessionDto, before },
  ({ body }) => service.login(body),
);

api.add(
  'post',
  '/auth/refresh',
  { access: 'guest', summary: 'Đổi refresh token', body: refreshBody, response: tokensDto, before },
  ({ body }) => rotateTokens(body.refreshToken),
);

api.add(
  'post',
  '/auth/logout',
  { access: 'guest', summary: 'Đăng xuất', body: refreshBody, response: okResponse, before },
  async ({ body }) => {
    await revokeSessionOf(body.refreshToken);
    return ok;
  },
);

export default api.router;
