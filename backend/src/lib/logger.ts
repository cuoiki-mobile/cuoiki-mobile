import { pino } from 'pino';
import { env } from '../config/env.js';

const secrets = [
  'password',
  'newPassword',
  'oldPassword',
  'accessToken',
  'refreshToken',
  'code',
  'authorization',
];

export const logger = pino({
  level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
  redact: { paths: secrets.flatMap((key) => [key, `*.${key}`, `*.*.${key}`]), censor: '***' },
  ...(env.NODE_ENV === 'development' && { transport: { target: 'pino-pretty' } }),
});
