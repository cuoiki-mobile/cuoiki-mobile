import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { fakeGrammar, fakeVideos, fakeVocab } from '../scripts/fake-data.js';
import { addDays } from '../src/lib/date.js';
import { UserVocab } from '../src/models/index.js';
import { importAny } from '../src/modules/admin/import-study.js';
import {
  answer,
  attemptBody,
  call,
  dateOf,
  expectError,
  minutesAgo,
  newUser,
  questionsOf,
  seedExam,
  type Client,
  type Question,
} from './helpers.js';

let examId: string;
let questions: Question[];
let words: { id: string; word: string }[];
let topicId: string;
const today = dateOf(new Date());

beforeAll(async () => {
  examId = await seedExam();
  for (const file of [fakeGrammar(), fakeVocab(), fakeVideos()]) await importAny(file);
  const user = await newUser();
  questions = await questionsOf(user, examId);
  topicId = (await user.get('/vocab/topics')).body.items[0].id;
  words = (await user.get(`/vocab/topics/${topicId}/words`)).body.words;
});

const review = (id: string, known: boolean, daysAgo = 0) => {
  const at = minutesAgo(daysAgo * 24 * 60 + 1);
  return { vocabId: id, known, reviewedAt: at.toISOString(), localDate: dateOf(at) };
};
const sendReviews = (user: Client, ...reviews: unknown[]) => user.post('/vocab/reviews', { reviews });
const home = async (user: Client, date = today) => (await user.get(`/home?date=${date}`)).body;
const todayOf = async (user: Client, date = today) => (await user.get(`/today?date=${date}`)).body;
const taskOf = (body: { tasks: { key: string; done: boolean }[] }, key: string) =>
  body.tasks.find((task) => task.key === key)!.done;

describe('từ vựng', () => {
  it('TC-43 lọc theo bộ, tìm theo tên', async () => {
    const user = await newUser();
    const { items: sets } = (await user.get('/vocab/sets')).body;
    expect(sets).toHaveLength(2);
    const set = sets.find((s: { name: string }) => s.name.startsWith('600'));
    expect(set).toMatchObject({ topicCount: 3, wordCount: 60 });
    const topics = (await user.get(`/vocab/topics?setId=${set.id}`)).body;
    expect(topics.total).toBe(3);
    expect(topics.items.every((t: { setId: string }) => t.setId === set.id)).toBe(true);
    expect((await user.get('/vocab/topics?q=hop%20dong')).body.total).toBe(1);
  });

  it('TC-24, TC-44 ôn từ: số đến hạn giảm, ngày ôn mới theo BR-16', async () => {
    const user = await newUser();
    const id = words[0]!.id;
    await sendReviews(user, review(id, true, 1));
    expect((await user.get(`/vocab/due?date=${today}`)).body).toMatchObject({ total: 1, items: [{ id }] });
    const { body } = await sendReviews(user, review(id, true));
    expect(body.results[0]).toMatchObject({ status: 'applied', boxLevel: 2, nextReview: addDays(today, 3) });
    expect((await user.get(`/vocab/due?date=${today}`)).body.total).toBe(0);
    expect((await user.get('/vocab/words?status=known')).body.total).toBe(1);
    expect((await user.get(`/vocab/topics/${topicId}/words`)).body.topic).toMatchObject({ knownCount: 1 });
    expect((await sendReviews(user, review(id, false, -0.5))).body.results[0].boxLevel).toBe(1);
  });

  it('gửi lặp, gửi song song, lô có phần tử lỗi', async () => {
    const user = await newUser();
    const batch = [review(words[0]!.id, true), review(words[1]!.id, false)];
    await Promise.all([sendReviews(user, ...batch), sendReviews(user, ...batch)]);
    const { body } = await sendReviews(user, ...batch, { vocabId: 'sai' });
    expect(body.results.map((r: { status: string }) => r.status)).toEqual(['ignored', 'ignored', 'rejected']);
    expect(body.results[0].boxLevel).toBe(1);
    expect(await UserVocab.countDocuments({ userId: user.id })).toBe(2);
  });

  it('BS-08.3 yêu thích: từ chưa học thì không thành đến hạn', async () => {
    const user = await newUser();
    const id = words[2]!.id;
    for (let i = 0; i < 2; i++) expect((await user.put(`/vocab/words/${id}/favorite`)).status).toBe(200);
    expect((await user.get('/vocab/words?favorite=true')).body).toMatchObject({
      total: 1,
      items: [{ id, status: 'new', nextReview: null }],
    });
    expect((await user.get('/vocab/due?date=2099-01-01')).body.total).toBe(0);
    expect((await sendReviews(user, review(id, true))).body.results[0].boxLevel).toBe(1);
    await user.delete(`/vocab/words/${id}/favorite`);
    expect((await user.get('/vocab/words?favorite=true')).body.total).toBe(0);
  });

  it('TC-45 từ cá nhân chỉ chủ sở hữu truy cập được; xóa thì hết đến hạn', async () => {
    const [user, other] = [await newUser(), await newUser()];
    expectError(await user.post('/vocab/words', { word: ' ', meaning: 'x' }), 400, 'VALIDATION_ERROR');
    const created = await user.post('/vocab/words', { word: 'grit', meaning: 'bền bỉ' });
    expect(created.status).toBe(201);
    const path = `/vocab/words/${created.body.id}`;
    expect((await user.patch(path, { meaning: 'kiên trì' })).body).toMatchObject({
      word: 'grit',
      meaning: 'kiên trì',
    });
    expect((await user.get('/vocab/words?mine=true')).body.total).toBe(1);

    expectError(await other.patch(path, { meaning: 'x' }), 404, 'NOT_FOUND');
    expectError(await other.delete(path), 404, 'NOT_FOUND');
    expectError(await other.put(`${path}/favorite`), 404, 'NOT_FOUND');
    const spy = await sendReviews(other, review(created.body.id, true));
    expect(spy.body.results[0].status).toBe('rejected');
    expectError(await user.patch(`/vocab/words/${words[0]!.id}`, { meaning: 'x' }), 404, 'NOT_FOUND');

    await sendReviews(user, review(created.body.id, true, 1));
    expect((await todayOf(user)).dueCards).toBe(1);
    expect((await user.delete(path)).status).toBe(200);
    expect((await todayOf(user)).dueCards).toBe(0);
  });

  it('TC-46 trò ghép cặp không có từ hay nghĩa trùng', async () => {
    const user = await newUser();
    const { pairs } = (await user.get(`/vocab/games/matching?topicId=${topicId}`)).body;
    expect(pairs).toHaveLength(8);
    expect(new Set(pairs.map((p: { meaning: string }) => p.meaning)).size).toBe(8);
    expect((await user.get('/vocab/games/matching')).body.pairs).toHaveLength(8);
  });
});

describe('Trang chủ và Hôm nay', () => {
  it('BS-09.4, BS-09.2 tài khoản mới toàn số 0, nhiệm vụ ôn thẻ tính là xong', async () => {
    const user = await newUser();
    expect(await home(user)).toMatchObject({
      streak: 0,
      totalStudySeconds: 0,
      xp: { total: 0, level: 1, today: 0 },
      goal: null,
      weakPart: null,
      dueCards: 0,
      unreadNotifications: 0,
    });
    expect(await todayOf(user)).toMatchObject({ tasksDone: 1, tasksTotal: 3 });
    expect((await user.get('/home')).status).toBe(200);
    expectError(await user.get('/home?date=2026-02-30'), 400, 'VALIDATION_ERROR');
  });

  it('TC-37, TC-39 đủ 3 nhiệm vụ, biểu đồ và streak cập nhật', async () => {
    const user = await newUser();
    const session = { id: randomUUID(), localDate: today, seconds: 1799 };
    const sendSession = (...sessions: unknown[]) => user.post('/study-sessions', { sessions });
    await Promise.all([sendSession(session), sendSession(session)]);
    expect((await sendSession(session)).body.results[0].status).toBe('ignored');
    expect(taskOf(await todayOf(user), 'study_30_minutes')).toBe(false);
    await sendSession({ ...session, id: randomUUID(), seconds: 1 });
    expect(await todayOf(user)).toMatchObject({ studySeconds: 1800, tasksDone: 2, streak: 0 });

    const other = await newUser();
    const stolen = await other.post('/study-sessions', { sessions: [session, { id: 'sai' }] });
    expect(stolen.body.results.map((r: { status: string }) => r.status)).toEqual(['rejected', 'rejected']);

    await user.put(
      `/attempts/${randomUUID()}`,
      attemptBody(examId, questions, (q) => q.correctOption),
    );
    const done = await todayOf(user, dateOf(minutesAgo(1)));
    expect(done).toMatchObject({ tasksDone: 3, streak: 1 });
    const { week, totalStudySeconds } = await home(user);
    expect(week).toHaveLength(7);
    expect(week.find((day: { date: string }) => day.date === today).studySeconds).toBe(1800);
    expect(totalStudySeconds).toBe(1800);
  });

  it('BS-09.3, BS-09.5 qua ngày mới: số liệu hôm nay về 0, streak giữ đến hết ngày', async () => {
    const user = await newUser();
    const yesterday = minutesAgo(24 * 60);
    await user.post('/practice/answers', {
      answers: [answer(questions[0]!, true, yesterday), answer(questions[1]!, true, minutesAgo(1))],
    });
    expect(await home(user, dateOf(minutesAgo(1)))).toMatchObject({ streak: 2, studiedToday: true });
    const tomorrow = addDays(dateOf(minutesAgo(1)), 1);
    expect(await home(user, tomorrow)).toMatchObject({ streak: 2, studiedToday: false, xp: { today: 0 } });
    expect((await home(user, addDays(tomorrow, 1))).streak).toBe(0);
  });

  it('BS-11.5 thẻ mục tiêu và Part yếu', async () => {
    const user = await newUser();
    await user.patch('/me', { targetScore: 700, targetDate: addDays(today, 10) });
    const part7 = questions.filter((q) => q.partNo === 7).slice(0, 5);
    const part5 = questions.filter((q) => q.partNo === 5).slice(0, 5);
    await user.post('/practice/answers', {
      answers: [...part7.map((q) => answer(q, false)), ...part5.map((q, i) => answer(q, i > 0))],
    });
    expect(await home(user)).toMatchObject({
      goal: { targetScore: 700, daysLeft: 10, currentScore: null, percent: 0 },
      weakPart: { partNo: 7, done: 5, accuracy: 0 },
    });
  });

  it('TC-38, BS-09.6 mục tiêu tự đặt', async () => {
    const [user, other] = [await newUser(), await newUser()];
    expectError(await user.post('/goals', { date: today, content: '  ' }), 400, 'VALIDATION_ERROR');
    const goal = (await user.post('/goals', { date: today, content: 'Ôn Part 5' })).body;
    expect(goal).toMatchObject({ date: today, done: false });
    expectError(await other.patch(`/goals/${goal.id}`, { done: true }), 404, 'NOT_FOUND');
    expectError(await other.delete(`/goals/${goal.id}`), 404, 'NOT_FOUND');
    expect((await user.patch(`/goals/${goal.id}`, { done: true })).body).toMatchObject({
      content: 'Ôn Part 5',
      done: true,
    });
    expect((await todayOf(user)).goals).toHaveLength(1);
    expect((await todayOf(user, addDays(today, 1))).goals).toHaveLength(0);
    expect((await user.delete(`/goals/${goal.id}`)).status).toBe(200);
    expect((await todayOf(user)).goals).toHaveLength(0);
  });
});

describe('nội dung khác', () => {
  it('TC-51 tìm kiếm toàn app', async () => {
    const user = await newUser();
    const search = async (q: string) => (await user.get(`/search?q=${encodeURIComponent(q)}`)).body;
    expect((await search('bị động')).grammarTopics).toHaveLength(1);
    expect((await search('HOP DONG')).vocabTopics).toHaveLength(1);
    expect((await search('so 1')).exams).toEqual([{ id: examId, title: 'Đề Đọc số 1', year: 2024 }]);
    expectError(await user.get('/search?q='), 400, 'VALIDATION_ERROR');
  });

  it('TC-34 nhớ vị trí video', async () => {
    const user = await newUser();
    const video = (await user.get('/videos')).body.items[0];
    expect(video.positionSec).toBe(0);
    await user.put(`/videos/${video.id}/progress`, { positionSec: 120.5 });
    expect((await user.get('/videos')).body.items[0].positionSec).toBe(120.5);
    await user.put(`/videos/${video.id}/progress`, { positionSec: 99999 });
    expect((await user.get('/videos')).body.items[0].positionSec).toBe(video.durationSec);
  });

  it('TC-35 phản hồi, khách cũng gửi được', async () => {
    expectError(await call('post', '/feedback', undefined, { content: '  ' }), 400, 'VALIDATION_ERROR');
    expect((await call('post', '/feedback', undefined, { content: 'Hay' })).status).toBe(201);
    expect((await call('get', '/info')).status).toBe(200);
  });
});
