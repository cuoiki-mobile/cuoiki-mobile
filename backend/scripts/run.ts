import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { connectDb } from '../src/lib/db.js';
import { AppError, type FieldIssue } from '../src/lib/errors.js';

/** Mở kết nối, chạy việc, in lỗi cho dễ đọc rồi đóng kết nối. */
export async function run(work: () => Promise<void>) {
  try {
    await connectDb(env.MONGODB_URI);
    await work();
  } catch (error) {
    process.exitCode = 1;
    console.error(error instanceof Error ? error.message : error);
    const details = error instanceof AppError ? error.details : undefined;
    for (const { message } of (details?.fields ?? []) as FieldIssue[]) console.error(`  - ${message}`);
    for (const message of (details?.errors ?? []) as string[]) console.error(`  - ${message}`);
  } finally {
    await mongoose.disconnect();
  }
}
