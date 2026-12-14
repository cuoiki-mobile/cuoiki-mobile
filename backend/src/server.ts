import mongoose from 'mongoose';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDb } from './lib/db.js';
import { logger } from './lib/logger.js';

await connectDb(env.MONGODB_URI);
const server = createApp().listen(env.PORT, () => {
  logger.info(`Server chạy tại http://localhost:${env.PORT}, tài liệu API tại /docs`);
});

let stopping = false;
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    if (stopping) return;
    stopping = true;
    // Chờ các request đang chạy xong rồi mới ngắt DB.
    server.close(() => void mongoose.disconnect().then(() => process.exit(0)));
    server.closeIdleConnections();
    setTimeout(() => process.exit(1), 10_000).unref();
  });
}
