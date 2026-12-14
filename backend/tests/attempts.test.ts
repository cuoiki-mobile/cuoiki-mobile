import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { Attempt, Exam } from '../src/models/index.js';
import {
  attemptBody,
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

let fullId: string;
let full: Question[];
let readingId: string;
let reading: Question[];
let admin: Client;

beforeAll(async () => {
  admin = await newUser('admin');
  fullId = await seedExam({ code: 'full', title: 'Đề đầy đủ', type: 'full' });
  full = await questionsOf(admin, fullId);
  readingId = await seedExam();
  reading = await questionsOf(admin, readingId);
});

describe('nộp bài', () => {
  it('TC-16 điểm, thống kê khớp; câu bỏ trống không tính sai', async () => {
    const user = await newUser();
    // Nghe đúng 60/100, Đọc đúng 50/100, 10 câu cuối bỏ trống.
    const choose = (q: Question, i: number) =>
      i >= 190 ? null : i < 60 || (i >= 100 && i < 150) ? rightOption(q) : wrongOption(q);
    const id = randomUUID();
    const { status, body } = await user.put(`/attempts/${id}`, attemptBody(fullId, full, choose));
    expect(status).toBe(200);
    expect(body).toMatchObject({ id, scoreListening: 300, scoreReading: 250, scoreTotal: 550 });
    expect(body.summary).toMatchObject({ correct: 110, wrong: 80, blank: 10 });
    const byPart = body.summary.byPart as { correct: number; total: number }[];
    expect(byPart.map((part) => part.total)).toEqual([6, 25, 39, 30, 30, 16, 54]);
    expect(byPart.reduce((sum, part) => sum + part.correct, 0)).toBe(110);
  });

  it('nộp lại cùng UUID, khác hoa thường, song song: một bản ghi, cùng kết quả', async () => {
    const user = await newUser();
    const id = randomUUID();
    const body = attemptBody(fullId, full, rightOption);
    const responses = await Promise.all([
      user.put(`/attempts/${id}`, body),
      user.put(`/attempts/${id.toUpperCase()}`, body),
      user.put(`/attempts/${id}`, attemptBody(fullId, full, wrongOption)),
    ]);
    expect(responses.map((r) => r.status)).toEqual([200, 200, 200]);
    expect(new Set(responses.map((r) => r.body.scoreTotal as number)).size).toBe(1);
    expect(await Attempt.countDocuments({ userId: user.id })).toBe(1);
    const today = (await user.get(`/today?date=${body.localDate}`)).body;
    expect(today.tasks.find((task: { key: string }) => task.key === 'take_exam').done).toBe(true);

    const other = await newUser();
    expectError(await other.put(`/attempts/${id}`, body), 409, 'ATTEMPT_CONFLICT');
    expectError(await other.get(`/attempts/${id}`), 404, 'NOT_FOUND');
  });

  it('thiếu câu, trùng câu, câu lạ, sai ngày, sai phiên bản thì từ chối', async () => {
    const user = await newUser();
    const good = attemptBody(readingId, reading, rightOption);
    const bad = [
      { ...good, answers: good.answers.slice(1) },
      { ...good, answers: [...good.answers.slice(1), good.answers[1]] },
      { ...good, answers: [...good.answers.slice(1), { questionId: full[0]!.id, chosen: 'A' }] },
      { ...good, localDate: '2020-01-01' },
      { ...good, contentVersion: 2 },
    ];
    for (const body of bad) {
      expectError(await user.put(`/attempts/${randomUUID()}`, body), 400, 'VALIDATION_ERROR');
    }
    expectError(await user.put('/attempts/khong-phai-uuid', good), 400, 'VALIDATION_ERROR');
    expect(await Attempt.countDocuments({ userId: user.id })).toBe(0);
  });

  it('đồng hồ máy chạy nhanh thì lấy giờ server', async () => {
    const user = await newUser();
    const future = minutesAgo(-3 * 24 * 60);
    const { body } = await user.put(
      `/attempts/${randomUUID()}`,
      attemptBody(readingId, reading, rightOption, future),
    );
    expect(new Date(body.submittedAt).getTime()).toBeLessThanOrEqual(Date.now());
    expect(new Date(body.startedAt) <= new Date(body.submittedAt)).toBe(true);
  });
});

it('TC-18, TC-49, BS-05.x lịch sử mới nhất trước, biểu đồ cũ đến mới', async () => {
  const user = await newUser();
  expect((await user.get('/attempts/stats')).body).toEqual({
    attemptCount: 0,
    examCount: 0,
    bestScore: null,
    points: [],
  });
  // Nộp sai thứ tự thời gian để chắc rằng sắp theo submittedAt.
  const submit = (minutes: number, correct: number) =>
    user.put(
      `/attempts/${randomUUID()}`,
      attemptBody(
        fullId,
        full,
        (q, i) => (i < correct ? rightOption(q) : wrongOption(q)),
        minutesAgo(minutes),
      ),
    );
  await submit(20, 120);
  await submit(30, 80);
  await submit(10, 200);
  await user.put(`/attempts/${randomUUID()}`, attemptBody(readingId, reading, rightOption, minutesAgo(5)));

  const history = (await user.get('/attempts')).body;
  expect(history.total).toBe(4);
  expect(history.items.map((a: { summary: { correct: number } }) => a.summary.correct)).toEqual([
    100, 200, 120, 80,
  ]);
  expect(history.items[0]).toMatchObject({ scoreListening: null, scoreReading: 495, scoreTotal: null });
  expect((await user.get(`/attempts?examId=${readingId}`)).body.total).toBe(1);
  const stats = (await user.get('/attempts/stats')).body;
  expect(stats).toMatchObject({ attemptCount: 4, examCount: 2, bestScore: 990 });
  expect(stats.points.map((p: { scoreTotal: number | null }) => p.scoreTotal === null)).toEqual([
    false,
    false,
    false,
    true,
  ]);
});

it.each(['package', 'questions'])('đề bị sửa giữa lúc đọc /%s: câu hỏi vẫn khớp phiên bản', async (path) => {
  const examId = await seedExam({ code: `racing-${path}`, title: 'Đề bị sửa' });
  const user = await newUser();
  const question = (await questionsOf(user, examId))[0]!;
  const findOne = Exam.findOne.bind(Exam);
  // Chèn một lần sửa của quản trị viên vào ngay sau lúc đọc đề, trước lúc đọc câu hỏi.
  vi.spyOn(Exam, 'findOne').mockImplementationOnce(((...args: Parameters<typeof findOne>) => ({
    lean: async () => {
      const exam = await findOne(...args).lean();
      await admin.patch(`/admin/questions/${question.id}`, { explanation: 'bản 2' });
      return exam;
    },
  })) as never);
  const read = async () => {
    const { body } = await user.get(`/exams/${examId}/${path}`);
    const version = (body.contentVersion ?? body.exam.contentVersion) as number;
    return { version, explanation: body.questions[0].explanation as string };
  };
  const during = await read();
  expect(during.version).toBe(1);
  expect(during.explanation).not.toBe('bản 2');
  expect(await read()).toEqual({ version: 2, explanation: 'bản 2' });
});

describe('đề thay đổi sau khi nộp hoặc sau khi tải về', () => {
  it('lịch sử giữ đáp án lúc nộp; bài làm từ đề cũ vẫn nộp được', async () => {
    const examId = await seedExam({ code: 'changing', title: 'Đề sẽ bị sửa' });
    const user = await newUser();
    const before = await questionsOf(user, examId);
    const oldBody = attemptBody(examId, before, rightOption);
    const id = randomUUID();
    await user.put(`/attempts/${id}`, oldBody);

    // Đổi đáp án câu 1 (BS-12.1), rồi thay câu 2 bằng câu khác.
    const [first, second] = before as [Question, Question];
    await admin.patch(`/admin/questions/${first.id}`, { correctOption: wrongOption(first) });
    await admin.delete(`/admin/questions/${second.id}`);
    expectError(await user.get(`/exams/${examId}`), 404, 'NOT_FOUND'); // về nháp vì thiếu câu
    const replacement = await admin.post(`/admin/exams/${examId}/questions`, {
      partNo: 5,
      orderNo: 2,
      content: 'Câu thay thế',
      options: ['A', 'B', 'C', 'D'].map((label) => ({ label, text: label })),
      correctOption: 'A',
    });
    expect(replacement.status).toBe(201);
    expect((await admin.post(`/admin/exams/${examId}/publish`)).status).toBe(200);

    const detail = (await user.get(`/attempts/${id}`)).body;
    expect(detail.summary.correct).toBe(100);
    expect(detail.answers).toHaveLength(100);
    expect(detail.answers[0]).toMatchObject({ correctOption: first.correctOption, isCorrect: true });
    expect(detail.answers[1]).toMatchObject({ id: second.id, flagged: false });

    // Bài làm offline từ phiên bản 1: chấm theo đáp án mới, nhận cả câu đã xóa.
    const late = await user.put(`/attempts/${randomUUID()}`, oldBody);
    expect(late.body.summary).toMatchObject({ correct: 99, wrong: 1 });
    // Khai phiên bản mới mà gửi danh sách câu cũ thì sai.
    const { contentVersion } = (await user.get(`/exams/${examId}`)).body;
    expect(contentVersion).toBe(4);
    const mismatch = await user.put(`/attempts/${randomUUID()}`, { ...oldBody, contentVersion });
    expectError(mismatch, 400, 'VALIDATION_ERROR');
    const after = await questionsOf(user, examId);
    const current = { ...attemptBody(examId, after, (q) => q.correctOption), contentVersion };
    expect((await user.put(`/attempts/${randomUUID()}`, current)).body.summary.correct).toBe(100);

    // Đề bị xóa hẳn vẫn nhận bài và câu trả lời luyện tập.
    await admin.delete(`/admin/exams/${examId}`);
    expect((await user.put(`/attempts/${randomUUID()}`, oldBody)).status).toBe(200);
    const at = new Date();
    const practice = await user.post('/practice/answers', {
      answers: [{ questionId: second.id, chosen: 'A', answeredAt: at.toISOString(), localDate: dateOf(at) }],
    });
    expect(practice.body.results[0].status).toBe('applied');
  });
});
