import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globalSetup: 'tests/global-setup.ts',
    setupFiles: 'tests/setup.ts',
    hookTimeout: 60_000,
    testTimeout: 30_000,
    env: {
      NODE_ENV: 'test',
      MONGODB_URI: 'mongodb://do-setup-ts-dat',
      JWT_SECRET: 'khoa-chi-dung-khi-chay-test-0123456789',
      BCRYPT_ROUNDS: '4',
      RATE_LIMIT_GLOBAL_PER_MIN: '100000',
      RATE_LIMIT_AUTH_PER_MIN: '100000',
    },
  },
});
