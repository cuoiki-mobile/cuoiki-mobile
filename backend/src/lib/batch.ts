import type { z } from './zod.js';

/** Giữ lại các phần tử đúng cấu trúc, kèm vị trí trong lô. Phần tử sai không làm hỏng cả lô. */
export function parseItems<T extends z.ZodType<object>>(schema: T, rawItems: unknown[]) {
  return rawItems.flatMap((raw, index) => {
    const { success, data } = schema.safeParse(raw);
    return success ? [{ ...data, index }] : [];
  });
}

/** Lấy id gốc từ phần tử sai cấu trúc, để app biết phần tử nào bị từ chối. */
export function rawId(item: unknown, key: string): string | null {
  const value = (item as Record<string, unknown> | null)?.[key];
  return typeof value === 'string' ? value : null;
}
