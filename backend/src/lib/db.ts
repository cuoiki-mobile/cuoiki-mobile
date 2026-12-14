import mongoose, { type ClientSession } from 'mongoose';
import { models } from '../models/index.js';

export async function connectDb(uri: string) {
  mongoose.set('strictQuery', 'throw');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  const hello = await mongoose.connection.db!.admin().command({ hello: 1 });
  if (!hello.setName) throw new Error('MongoDB phải chạy dạng replica set để dùng được transaction.');
  await Promise.all(models.map((model) => model.init()));
}

const isDuplicateKey = (error: unknown) => (error as { code?: number } | null)?.code === 11000;
export { isDuplicateKey };

/**
 * Chạy `work` trong transaction. `work` có thể bị gọi lại khi đụng độ nên không được để lại thay đổi
 * ngoài DB. Hai request cùng tạo một document cho ra lỗi trùng khóa; chạy lại thì request sau thấy được
 * bản ghi của request trước.
 */
export async function inTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await mongoose.connection.withSession((session) =>
        session.withTransaction(() => work(session), { readConcern: { level: 'snapshot' } }),
      );
    } catch (error) {
      if (!isDuplicateKey(error) || attempt === 3) throw error;
    }
  }
}
