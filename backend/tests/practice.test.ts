import { beforeAll, describe, expect, it } from 'vitest';
import { fakeExam, fakeGrammar } from '../scripts/fake-data.js';
import { PracticeAnswer } from '../src/models/index.js';
import { importAny } from '../src/modules/admin/import-study.js';
import {
  answer,
  call,
  dateOf,
  expectError,
  minutesAgo,
  newUser,
  questionsOf,
  rightOption,
  seedExam,
  wrongOption,
  type Client,
  type Question,
} from './helpers.js';

let examId: string;
let questions: Question[];

beforeAll(async () => {
  examId = await seedExam();
  await seedExam({ code: 'full', title: 'ĐỀ Đầy đủ (A+B)', year: 2025, type: 'full' });
  await importAny(fakeExam({ code: 'draft', title: 'Đề nháp', year: 2024, type: 'reading' }));
  await importAny(fakeGrammar());
  questions = await questionsOf(await newUser(), examId);
});

const send = (user: Client, ...answers: unknown[]) => user.post('/practice/answers', { answers });
const progressOf = async (user: Client) => (await user.get(`/exams/${examId}`)).body.progress;
const todayOf = async (user: Client) => (await user.get(`/home?date=${dateOf(new Date())}`)).body;

describe('khám phá đề', () => {
  it('TC-09 lọc theo năm, số lượng khớp, không lộ đề nháp', async () => {
    const all = await call('get', '/exams');
    expect(all.body.total).toBe(2);
    expect(all.body.items[0].progress).toBeNull();
    const only2024 = await call('get', '/exams?year=2024');
    expect(only2024.body.items.map((exam: { id: string }) => exam.id)).toEqual([examId]);
    expect((await call('get', '/exams/years')).body).toEqual({
      total: 2,
      years: [
        { year: 2025, count: 1 },
        { year: 2024, count: 1 },
      ],
    });
  });

  it('TC-10 tìm không phân biệt hoa thường và dấu, ký tự đặc biệt không phá truy vấn', async () => {
    const totalOf = async (q: string) =>
      (await call('get', `/exams?q=${encodeURIComponent(q)}`)).body.total as number;
    expect(await totalOf('đề ĐẦY')).toBe(1);
    expect(await totalOf('de day')).toBe(1);
    expect(await totalOf('(a+b)')).toBe(1);
    expect(await totalOf('.*')).toBe(0);
    expect(await totalOf('không có')).toBe(0);
  });

  it('lọc theo Part, phân trang, tham số sai', async () => {
    expect((await call('get', '/exams?part=2')).body.total).toBe(1);
    const page2 = await call('get', '/exams?limit=1&page=2');
    expect(page2.body).toMatchObject({ total: 2, page: 2, limit: 1 });
    expect(page2.body.items).toHaveLength(1);
    expectError(await call('get', '/exams?limit=101'), 400, 'VALIDATION_ERROR');
    expectError(await call('get', '/exams/abc'), 400, 'VALIDATION_ERROR');
  });

  it('TC-08 khách xem được chi tiết nhưng không xem được câu hỏi', async () => {
    expect((await call('get', `/exams/${examId}`)).body).toMatchObject({
      totalQuestions: 100,
      progress: null,
    });
    expectError(await call('get', `/exams/${examId}/questions`), 401, 'SESSION_EXPIRED');
  });

  it('gói offline có đủ câu và khớp phiên bản', async () => {
    const { body } = await (await newUser()).get(`/exams/${examId}/package`);
    expect(body.questions).toHaveLength(100);
    expect(body.exam.contentVersion).toBe(1);
    expect(body.exam.packageBytes).toBeGreaterThan(10_000);
  });
});

describe('trả lời câu hỏi', () => {
  it('TC-36, TC-40 chấm ngay, cộng XP một lần cho mỗi câu', async () => {
    const user = await newUser();
    const [q1, q2] = questions as [Question, Question];
    const first = await send(user, answer(q1, true, minutesAgo(9)), answer(q2, false, minutesAgo(8)));
    expect(first.body).toEqual({
      results: [
        { questionId: q1.id, status: 'applied', isCorrect: true, xpEarned: 10 },
        { questionId: q2.id, status: 'applied', isCorrect: false, xpEarned: 0 },
      ],
      totalXp: 10,
    });
    expect((await send(user, answer(q1, true, minutesAgo(7)))).body.totalXp).toBe(10);
    // Sai rồi làm lại đúng: rời tab Câu sai, và được XP vì đây là lần đúng đầu tiên.
    expect((await user.get('/practice/wrong')).body.total).toBe(1);
    expect((await send(user, answer(q2, true, minutesAgo(6)))).body.totalXp).toBe(20);
    expect((await user.get('/practice/wrong')).body.total).toBe(0);
  });

  it('BS-03.6 làm 4 đúng 3 thì chính xác 75%', async () => {
    const user = await newUser();
    await send(user, ...questions.slice(0, 4).map((q, i) => answer(q, i !== 0)));
    expect(await progressOf(user)).toEqual({
      done: 4,
      correct: 3,
      wrong: 1,
      total: 100,
      percent: 4,
      accuracy: 75,
    });
    const wrong = await user.get(`/exams/${examId}/questions?filter=wrong`);
    expect(wrong.body.questions).toHaveLength(1);
    expect(wrong.body.questions[0].myAnswer).toMatchObject({ chosen: wrongOption(questions[0]!) });
  });

  it('gửi lại cùng lô, gửi song song: không đổi gì', async () => {
    const user = await newUser();
    const batch = questions.slice(0, 10).map((q) => answer(q, true));
    await Promise.all([send(user, ...batch), send(user, ...batch), send(user, ...batch)]);
    const again = await send(user, ...batch);
    expect(again.body.totalXp).toBe(100);
    expect(new Set(again.body.results.map((r: { status: string }) => r.status))).toEqual(
      new Set(['ignored']),
    );
    expect((await todayOf(user)).xp).toMatchObject({ total: 100, today: 100 });
    expect(await PracticeAnswer.countDocuments({ userId: user.id })).toBe(10);
  });

  it('đồng hồ máy chạy nhanh: gửi lại lô có một câu làm hai lần vẫn không bị tính thêm', async () => {
    const user = await newUser();
    const q = questions[0]!;
    const future = (minutes: number) => minutesAgo(-minutes);
    const batch = [answer(q, false, future(60)), answer(q, true, future(61))];
    const first = await send(user, ...batch);
    expect(first.body.results.map((r: { status: string }) => r.status)).toEqual(['applied', 'applied']);
    const saved = () => PracticeAnswer.findOne({ userId: user.id }).lean();
    const before = await saved();
    expect(before!.answeredAt!.getTime()).toBeLessThanOrEqual(Date.now() + 1);

    const again = await send(user, ...batch);
    expect(again.body.results.map((r: { status: string }) => r.status)).toEqual(['ignored', 'ignored']);
    expect(await saved()).toEqual(before);
    // Chỉnh lại đồng hồ rồi làm tiếp thì vẫn được ghi nhận.
    expect((await send(user, answer(q, false, new Date()))).body.results[0].status).toBe('applied');
  });

  it('xóa tiến độ: câu làm trước lúc xóa mà server chưa từng nhận cũng bị bỏ qua', async () => {
    const user = await newUser();
    const [q1, q2] = questions as [Question, Question];
    await send(user, answer(q1, true, minutesAgo(9)));
    await user.delete(`/exams/${examId}/progress`);

    const late = await send(user, answer(q1, true, minutesAgo(8)), answer(q2, true, minutesAgo(8)));
    expect(late.body.results.map((r: { status: string }) => r.status)).toEqual(['ignored', 'ignored']);
    expect(late.body.totalXp).toBe(10);
    expect(await progressOf(user)).toMatchObject({ done: 0, correct: 0, wrong: 0 });
    expect((await user.get('/practice/wrong')).body.total).toBe(0);

    // Làm lại sau khi xóa: câu cũ không được cộng XP nữa, câu chưa từng đúng thì có.
    const redo = await send(user, answer(q1, true, new Date()), answer(q2, true, new Date()));
    expect(redo.body.results.map((r: { xpEarned: number }) => r.xpEarned)).toEqual([0, 10]);
    expect(await progressOf(user)).toMatchObject({ done: 2, correct: 2 });
  });

  it('xóa tiến độ chủ đề ngữ pháp cũng chặn câu chưa từng nhận, không đụng tới đề', async () => {
    const user = await newUser();
    await send(user, answer(questions[0]!, true, minutesAgo(9)));
    const topicId = (await user.get('/grammar/topics')).body.items[0].id as string;
    const q = (await user.get(`/grammar/topics/${topicId}/questions`)).body.questions[0];
    await user.delete(`/grammar/topics/${topicId}/progress`);
    const late = { ...answer(q, true, minutesAgo(5)), chosen: q.correctOption };
    expect((await send(user, late)).body.results[0].status).toBe('ignored');
    expect(await progressOf(user)).toMatchObject({ done: 1 });
  });

  it('lô gửi sai thứ tự: giữ lần trả lời mới nhất', async () => {
    const user = await newUser();
    const q = questions[0]!;
    await send(user, answer(q, true, minutesAgo(1)), answer(q, false, minutesAgo(5)));
    expect(await progressOf(user)).toMatchObject({ done: 1, correct: 1 });
    expect((await send(user, answer(q, false, minutesAgo(3)))).body.results[0].status).toBe('ignored');
  });

  it('một câu lỗi không làm hỏng cả lô', async () => {
    const user = await newUser();
    const good = answer(questions[0]!, true);
    const { status, body } = await send(
      user,
      { ...good, questionId: '0123456789abcdef01234567' },
      { ...good, questionId: 'sai' },
      null,
      { ...good, localDate: '2020-01-01' },
      { ...good, chosen: 'E' },
      good,
    );
    expect(status).toBe(200);
    expect(body.results.map((r: { status: string }) => r.status)).toEqual([
      ...Array(5).fill('rejected'),
      'applied',
    ]);
    expectError(await send(user), 400, 'VALIDATION_ERROR');
    expectError(await send(user, ...Array(101).fill(good)), 400, 'VALIDATION_ERROR');
  });

  it('Part 2 không có phương án D', async () => {
    const user = await newUser();
    const fullId = (await call('get', '/exams?type=full')).body.items[0].id as string;
    const part2 = (await user.get(`/exams/${fullId}/questions?part=2`)).body;
    expect(part2.questions).toHaveLength(25);
    expect(part2.groups).toHaveLength(25);
    expect(part2.questions.every((q: { options: unknown[] }) => q.options.length === 3)).toBe(true);
    const bad = { ...answer(part2.questions[0], true), chosen: 'D' };
    expect((await send(user, bad)).body.results[0].status).toBe('rejected');
  });
});

describe('xóa tiến độ', () => {
  it('về 0, không cày lại được XP, câu trả lời cũ gửi muộn không sống lại', async () => {
    const user = await newUser();
    const [q1, q2] = questions as [Question, Question];
    await send(user, answer(q1, true, minutesAgo(10)), answer(q2, false, minutesAgo(10)));
    expect((await user.delete(`/exams/${examId}/progress`)).status).toBe(200);
    expect(await progressOf(user)).toMatchObject({ done: 0, correct: 0, percent: 0 });
    expect((await user.get('/practice/wrong')).body.total).toBe(0);

    expect((await send(user, answer(q1, true, minutesAgo(5)))).body.results[0].status).toBe('ignored');
    const redo = await send(user, answer(q1, true, new Date()));
    expect(redo.body.results[0]).toMatchObject({ status: 'applied', xpEarned: 0 });
    expect(await progressOf(user)).toMatchObject({ done: 1, correct: 1 });
  });
});

it('TC-48 lọc câu khó và tiến độ theo độ khó', async () => {
  const user = await newUser();
  const { body } = await user.get(`/exams/${examId}/questions?difficulty=hard`);
  expect(body.questions.length).toBeGreaterThan(0);
  expect(body.questions.every((q: { difficulty: string }) => q.difficulty === 'hard')).toBe(true);
  await send(user, answer(body.questions[0], true));
  const progress = (await user.get('/practice/progress')).body;
  expect(progress.overall).toMatchObject({ done: 1, total: 300 });
  expect(progress.byDifficulty.find((row: { difficulty: string }) => row.difficulty === 'hard').done).toBe(1);
  expect(progress.byPart).toHaveLength(7);
});

it('đánh dấu câu, gửi lặp được', async () => {
  const user = await newUser();
  const q = questions[7]!;
  for (let i = 0; i < 2; i++) expect((await user.put(`/bookmarks/${q.id}`)).status).toBe(200);
  const { body } = await user.get('/bookmarks');
  expect(body).toMatchObject({ total: 1, items: [{ id: q.id, isBookmarked: true }] });
  for (let i = 0; i < 2; i++) expect((await user.delete(`/bookmarks/${q.id}`)).status).toBe(200);
  expect((await user.get('/bookmarks')).body.total).toBe(0);
  expectError(await user.put('/bookmarks/0123456789abcdef01234567'), 404, 'NOT_FOUND');
});

describe('ngữ pháp', () => {
  it('TC-41, TC-42, BS-07.x', async () => {
    const user = await newUser();
    const { body: list } = await user.get('/grammar/topics');
    expect(list.total).toBe(6);
    const topicId = list.items[0].id as string;
    const { questions: topicQuestions } = (await user.get(`/grammar/topics/${topicId}/questions`)).body;
    await send(user, ...topicQuestions.slice(0, 3).map((q: Question, i: number) => answer(q, i > 0)));
    expect((await user.get(`/grammar/topics/${topicId}`)).body.progress).toMatchObject({
      done: 3,
      total: 10,
      percent: 30,
      accuracy: 67,
    });
    const wrong = await user.get(`/practice/wrong?source=grammar&topicId=${topicId}`);
    expect(wrong.body.items.map((q: Question) => q.id)).toEqual([topicQuestions[0].id]);
    expect((await user.get('/practice/wrong?source=exam')).body.total).toBe(0);
    expect((await user.get('/practice/progress?source=grammar')).body.overall.done).toBe(3);

    const random = (await user.get('/grammar/questions/random')).body.questions as Question[];
    expect(new Set(random.map((q) => q.id)).size).toBe(10);
    expect((await user.get(`/grammar/topics?q=${encodeURIComponent('bi dong')}`)).body.total).toBe(1);
    const empty = list.items[5].id as string;
    expect((await user.get(`/grammar/topics/${empty}/questions`)).body.questions).toEqual([]);

    await user.delete(`/grammar/topics/${topicId}/progress`);
    expect((await user.get(`/grammar/topics/${topicId}`)).body.progress.done).toBe(0);
  });

  it('TC-33 đánh dấu đã học', async () => {
    const user = await newUser();
    const topicId = (await user.get('/grammar/topics')).body.items[0].id as string;
    const lesson = async () => (await user.get(`/grammar/topics/${topicId}`)).body.lessons[0];
    const { id } = await lesson();
    for (let i = 0; i < 2; i++) expect((await user.put(`/grammar/lessons/${id}/learned`)).status).toBe(200);
    expect((await lesson()).learnedAt).not.toBeNull();
    await user.delete(`/grammar/lessons/${id}/learned`);
    expect((await lesson()).learnedAt).toBeNull();
    expectError(await user.put(`/grammar/lessons/${topicId}/learned`), 404, 'NOT_FOUND');
  });
});

it('người dùng A không thấy dữ liệu của B', async () => {
  const [a, b] = [await newUser(), await newUser()];
  await send(a, { ...answer(questions[0]!, false), chosen: wrongOption(questions[0]!) });
  await a.put(`/bookmarks/${questions[0]!.id}`);
  expect(await progressOf(b)).toMatchObject({ done: 0 });
  expect((await b.get('/practice/wrong')).body.total).toBe(0);
  expect((await b.get('/bookmarks')).body.total).toBe(0);
  expect(rightOption(questions[0]!)).toBe(questions[0]!.correctOption);
});
