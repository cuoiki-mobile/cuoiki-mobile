import request, { type Response } from 'supertest';
import { expect } from 'vitest';
import { fakeAnswer, fakeExam } from '../scripts/fake-data.js';
import { createApp } from '../src/app.js';
import { User } from '../src/models/index.js';
import { publishExam } from '../src/modules/admin/exam-editor.js';
import { importExam } from '../src/modules/admin/import-exam.js';

const app = createApp();
export const PASSWORD = 'Abc12345';
let counter = 0;

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';
export type Client = Awaited<ReturnType<typeof newUser>>;

export function call(method: Method, path: string, token?: string, body?: unknown): Promise<Response> {
  const req = request(app)[method](`/api/v1${path}`);
  if (token) void req.set('Authorization', `Bearer ${token}`);
  return Promise.resolve(body === undefined ? req : req.send(body as object));
}
export const raw = () => request(app);

export async function newUser(role: 'user' | 'admin' = 'user') {
  const email = `user${++counter}@example.com`;
  const { body } = await call('post', '/auth/register', undefined, { email, password: PASSWORD });
  if (role === 'admin') await User.updateOne({ email }, { role });
  const token = body.accessToken as string;
  return {
    email,
    id: body.user.id as string,
    token,
    refreshToken: body.refreshToken as string,
    get: (path: string) => call('get', path, token),
    post: (path: string, data?: unknown) => call('post', path, token, data),
    put: (path: string, data?: unknown) => call('put', path, token, data),
    patch: (path: string, data?: unknown) => call('patch', path, token, data),
    delete: (path: string, data?: unknown) => call('delete', path, token, data),
  };
}

export function expectError(response: Response, status: number, code: string) {
  expect({ status: response.status, code: response.body.error?.code }).toEqual({ status, code });
}

export async function seedExam(options: Partial<Parameters<typeof fakeExam>[0]> = {}) {
  const input = { code: 'exam-1', title: 'Đề Đọc số 1', year: 2024, type: 'reading' as const, ...options };
  const { examId } = await importExam(fakeExam(input));
  await publishExam(examId);
  return examId.toString();
}

export interface Question {
  id: string;
  orderNo: number;
  partNo: number | null;
  correctOption: string;
}
export async function questionsOf(client: Client, examId: string): Promise<Question[]> {
  return (await client.get(`/exams/${examId}/questions`)).body.questions;
}

export const rightOption = (q: Question) => fakeAnswer(q.orderNo, q.partNo);
export const wrongOption = (q: Question) => (rightOption(q) === 'A' ? 'B' : 'A');

export const dateOf = (at: Date) => at.toISOString().slice(0, 10);
export const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);

export const answer = (q: Question, right: boolean, at = minutesAgo(1)) => ({
  questionId: q.id,
  chosen: right ? rightOption(q) : wrongOption(q),
  answeredAt: at.toISOString(),
  localDate: dateOf(at),
});

export const attemptBody = (
  examId: string,
  questions: Question[],
  choose: (q: Question, index: number) => string | null,
  at = minutesAgo(1),
) => ({
  examId,
  contentVersion: 1,
  startedAt: new Date(at.getTime() - 3_600_000).toISOString(),
  submittedAt: at.toISOString(),
  localDate: dateOf(at),
  timeSpentSec: 3000,
  answers: questions.map((q, i) => ({ questionId: q.id, chosen: choose(q, i), flagged: i === 0 })),
});
