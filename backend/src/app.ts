import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { pinoHttp } from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { API_PREFIX } from './lib/route.js';
import { errorHandler, notFound } from './middleware/error.js';
import { globalLimiter } from './middleware/rate-limit.js';
import activity from './modules/activity/activity.routes.js';
import admin from './modules/admin/admin.routes.js';
import { UPLOAD_DIR } from './modules/admin/media.js';
import attempts from './modules/attempts/attempts.routes.js';
import auth from './modules/auth/auth.routes.js';
import content from './modules/content/content.routes.js';
import exams from './modules/exams/exams.routes.js';
import grammar from './modules/grammar/grammar.routes.js';
import practice from './modules/practice/practice.routes.js';
import users from './modules/users/users.routes.js';
import vocab from './modules/vocab/vocab.routes.js';
import { buildOpenApi } from './openapi.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(
    pinoHttp({
      logger,
      // Chỉ ghi những gì cần để tra lỗi, không ghi header và body.
      serializers: {
        req: (req: { method: string; url: string }) => ({ method: req.method, url: req.url }),
        res: (res: { statusCode: number }) => ({ status: res.statusCode }),
      },
    }),
  );
  app.use(
    helmet({
      // Trang /docs chạy qua http khi phát triển nên không ép nâng lên https.
      contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(cors({ origin: env.CORS_ORIGINS, exposedHeaders: ['Retry-After'] }));

  app.get('/health', (_req, res) => {
    const dbReady = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
    res.status(dbReady ? 200 : 503).json({ status: dbReady ? 'ok' : 'db_unavailable' });
  });

  const document = buildOpenApi();
  app.get('/docs.json', (_req, res) => {
    res.json(document);
  });
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(document));
  // Tên tệp là UUID nên nội dung không bao giờ đổi, cho app và trình duyệt lưu đệm lâu.
  app.use('/uploads', express.static(UPLOAD_DIR, { immutable: true, maxAge: '365d', index: false }));

  app.use(API_PREFIX, globalLimiter);
  for (const router of [auth, users, exams, practice, attempts, grammar, vocab, activity, content, admin]) {
    app.use(API_PREFIX, router);
  }
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
