import { randomBytes } from 'node:crypto';
import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { fakeExam, fakeGrammar, fakeVocab } from '../scripts/fake-data.js';
import { Exam, Question, QuestionGroup } from '../src/models/index.js';
import { UPLOAD_DIR } from '../src/modules/admin/media.js';
import { importAny } from '../src/modules/admin/import-study.js';
import { answer, call, expectError, newUser, questionsOf, raw, seedExam, type Client } from './helpers.js';

let admin: Client;
let user: Client;
beforeAll(async () => {
  admin = await newUser('admin');
  user = await newUser();
});

type ExamFile = ReturnType<typeof fakeExam>;
const file = (code: string): ExamFile => fakeExam({ code, title: `Đề ${code}`, year: 2024, type: 'reading' });
const importFile = (body: unknown) => admin.post('/admin/exams/import', body);

async function documentedRoutes() {
  const document = (await raw().get('/docs.json')).body;
  return Object.entries<Record<string, unknown>>(document.paths).flatMap(([url, methods]) =>
    Object.keys(methods).map((method) => ({ method: method as 'get', url: url.replace('/api/v1', '') })),
  );
}

it('có đúng các endpoint trong doc/be/02-api.md', async () => {
  const markdown = await readFile(new URL('../../doc/be/02-api.md', import.meta.url), 'utf8');
  const planned = [...markdown.matchAll(/^\| (GET|POST|PUT|PATCH|DELETE) \| `([^`]+)`/gm)].map(
    ([, method, url]) => `${method} ${url!.replace(/:(\w+)/g, '{$1}')}`,
  );
  const actual = (await documentedRoutes()).map(({ method, url }) => `${method.toUpperCase()} ${url}`);
  expect(planned.length).toBeGreaterThan(0);
  expect(actual.sort()).toEqual(planned.sort());
});

it('BS-12.4 học viên và khách bị từ chối ở mọi đường dẫn quản trị', async () => {
  const adminRoutes = (await documentedRoutes()).filter(({ url }) => url.startsWith('/admin'));
  expect(adminRoutes.length).toBeGreaterThan(0);
  for (const { method, url } of adminRoutes) {
    const target = url.replace('{id}', '0123456789abcdef01234567');
    expectError(await call(method, target, user.token), 403, 'FORBIDDEN');
    expectError(await call(method, target), 401, 'SESSION_EXPIRED');
  }
});

describe('nhập đề từ JSON', () => {
  it('TC-31, TC-50 nhập, xuất bản, học viên thấy đề và nhận thông báo đúng một lần', async () => {
    const muted = await newUser();
    await muted.patch('/me/settings', { newExamNotify: false });
    const { body } = await importFile(file('moi'));
    expect(body).toMatchObject({ created: true, exam: { status: 'draft', errors: [], totalQuestions: 100 } });
    const id = body.exam.id as string;
    expectError(await user.get(`/exams/${id}`), 404, 'NOT_FOUND');
    for (let i = 0; i < 2; i++) expect((await admin.post(`/admin/exams/${id}/publish`)).status).toBe(200);
    expect((await user.get(`/exams/${id}`)).status).toBe(200);

    const notices = (await user.get('/notifications')).body;
    expect(notices).toMatchObject({ total: 1, unread: 1, items: [{ body: 'Đề moi', link: `/exams/${id}` }] });
    expect((await muted.get('/notifications')).body.total).toBe(0);
    const notice = notices.items[0].id as string;
    expectError(await muted.patch(`/notifications/${notice}/read`), 404, 'NOT_FOUND');
    await user.patch(`/notifications/${notice}/read`);
    expect((await user.get('/notifications')).body.unread).toBe(0);
  });

  it('nhập lại: không trùng, không tăng phiên bản nếu không đổi, giữ id và tiến độ', async () => {
    const source = file('nhap-lai');
    const id = (await importFile(source)).body.exam.id as string;
    await admin.post(`/admin/exams/${id}/publish`);
    const before = await questionsOf(user, id);
    await user.post('/practice/answers', { answers: [answer(before[0]!, true)] });

    const same = (await importFile(source)).body;
    expect(same).toMatchObject({ created: false, contentChanged: false, exam: { contentVersion: 1 } });

    source.questions[0]!.explanation = 'Giải thích mới';
    source.questions[99]!.partNo = 5;
    source.questions[99]!.group = null;
    const changed = (await importFile(source)).body;
    expect(changed).toMatchObject({
      contentChanged: true,
      exam: { id, contentVersion: 2, status: 'published', totalQuestions: 100 },
    });
    const after = await questionsOf(user, id);
    expect(after[0]!.id).toBe(before[0]!.id);
    expect(after[99]!.id).not.toBe(before[99]!.id);
    expect((await user.get(`/exams/${id}`)).body.progress.done).toBe(1);
    expect(await Question.countDocuments({ examId: id })).toBe(101);
    expect(await Exam.countDocuments({ importKey: 'nhap-lai' })).toBe(1);

    source.questions.pop();
    expect((await importFile(source)).body.exam).toMatchObject({ status: 'draft', totalQuestions: 99 });
  });

  it('file sai: liệt kê mọi lỗi kèm số câu, không ghi gì', async () => {
    const bad = file('sai');
    const questions = bad.questions as Record<string, unknown>[];
    questions[4]!.options = { A: 'x', B: 'y', C: 'z' };
    questions[9]!.orderNo = 9;
    questions[40]!.group = 'khong-co';
    const response = await importFile(bad);
    expectError(response, 400, 'VALIDATION_ERROR');
    const messages = response.body.error.details.fields.map((f: { message: string }) => f.message).join('\n');
    expect(messages).toContain('Câu 5: cần đúng 4 phương án');
    expect(messages).toContain('Câu 9 bị trùng số thứ tự');
    expect(messages).toContain('Câu 41: cần một nhóm thuộc Part 6');
    delete questions[2]!.answer;
    const shape = await importFile(bad);
    expect(shape.body.error.details.fields[0].message).toMatch(/^Câu 3: answer/);
    expect(await Exam.countDocuments({ importKey: 'sai' })).toBe(0);
    expectError(await importFile([]), 400, 'VALIDATION_ERROR');
  });

  it('ngữ pháp và từ vựng: nhập lại giữ nguyên id, bỏ từ thì hết đến hạn', async () => {
    await importAny(fakeGrammar());
    const [topic] = (await user.get('/grammar/topics')).body.items;
    const detail = () => user.get(`/grammar/topics/${topic.id}`);
    const lessonId = (await detail()).body.lessons[0].id;
    await user.put(`/grammar/lessons/${lessonId}/learned`);
    await importAny(fakeGrammar());
    expect((await detail()).body.lessons[0]).toMatchObject({ id: lessonId });
    expect((await detail()).body.lessons[0].learnedAt).not.toBeNull();
    expect((await detail()).body.progress.total).toBe(10);

    const vocab = fakeVocab();
    await importAny(vocab);
    const topicId = (await user.get('/vocab/topics?q=hop%20dong')).body.items[0].id;
    const words = async () => (await user.get(`/vocab/topics/${topicId}/words`)).body.words;
    const [first] = await words();
    const at = new Date(Date.now() - 60_000).toISOString();
    await user.post('/vocab/reviews', {
      reviews: [{ vocabId: first.id, known: true, reviewedAt: at, localDate: at.slice(0, 10) }],
    });
    vocab.sets[0]!.topics[0]!.words.shift();
    await importAny(vocab);
    expect(await words()).toHaveLength(19);
    expect((await user.get('/vocab/due?date=2099-01-01')).body.total).toBe(0);
  });
});

describe('soạn đề bằng tay', () => {
  it('tạo đề, nhóm, câu; kiểm tra ràng buộc; thiếu câu thì không xuất bản được', async () => {
    const exam = (
      await admin.post('/admin/exams', {
        title: 'Đề tay',
        setName: 'Bộ 1',
        year: 2026,
        type: 'full',
        source: 'Tự soạn',
      })
    ).body;
    expect(exam).toMatchObject({ status: 'draft', durationMin: 120, setName: 'Bộ 1', totalQuestions: 0 });
    const group = (await admin.post(`/admin/exams/${exam.id}/groups`, { partNo: 2, transcript: 'x' })).body;
    const options = ['A', 'B', 'C'].map((label) => ({ label, text: label }));
    const question = { partNo: 2, orderNo: 7, groupId: group.id, options, correctOption: 'C' };
    const add = (fields: object) =>
      admin.post(`/admin/exams/${exam.id}/questions`, { ...question, ...fields });
    const created = await add({});
    expect(created.status).toBe(201);
    for (const bad of [
      { orderNo: 7 },
      { orderNo: 8, groupId: null },
      { orderNo: 8, correctOption: 'D' },
      { orderNo: 8, partNo: 1 },
      { orderNo: 8, options: options.slice(1) },
      { orderNo: 8, partNo: 5, content: 'x' },
    ]) {
      expectError(await add(bad), 400, 'VALIDATION_ERROR');
    }
    const incomplete = await admin.post(`/admin/exams/${exam.id}/publish`);
    expectError(incomplete, 409, 'EXAM_INCOMPLETE');
    expect(incomplete.body.error.details.errors).toHaveLength(7);

    const path = `/admin/questions/${created.body.id}`;
    expect((await admin.patch(path, { correctOption: 'A' })).body).toMatchObject({
      correctOption: 'A',
      orderNo: 7,
    });
    expectError(await admin.patch(path, { options: [] }), 400, 'VALIDATION_ERROR');
    const detail = (await admin.get(`/admin/exams/${exam.id}`)).body;
    expect(detail.warnings).toEqual(['Câu 7 (Part 2) thiếu audio']);
    const size = detail.packageBytes as number;
    await admin.patch(`/admin/groups/${group.id}`, {
      audioUrl: 'https://example.com/a.mp3',
      audioBytes: 5000,
    });
    expect((await admin.get(`/admin/exams/${exam.id}`)).body.packageBytes).toBeGreaterThan(size + 5000);

    expectError(await admin.delete(`/admin/groups/${group.id}`), 400, 'VALIDATION_ERROR');
    const empty = (await admin.post(`/admin/exams/${exam.id}/groups`, { partNo: 7 })).body;
    expect((await admin.delete(`/admin/groups/${empty.id}`)).status).toBe(200);
    expect(await QuestionGroup.countDocuments({ examId: exam.id })).toBe(1);
  });

  it('BS-12.2 xóa đề: biến khỏi danh sách; đề đang xuất bản không thêm câu được', async () => {
    const id = await seedExam({ code: 'xoa', title: 'Đề sẽ xóa', year: 2020 });
    const options = ['A', 'B', 'C', 'D'].map((label) => ({ label, text: label }));
    const extra = { partNo: 5, orderNo: 101, content: 'x', options, correctOption: 'A' };
    expectError(await admin.post(`/admin/exams/${id}/questions`, extra), 400, 'VALIDATION_ERROR');
    expectError(await admin.patch(`/admin/exams/${id}`, { type: 'full' }), 400, 'VALIDATION_ERROR');
    expect((await admin.patch(`/admin/exams/${id}`, { title: 'Tên Mới' })).body.title).toBe('Tên Mới');
    expect((await call('get', '/exams?q=ten%20moi')).body.total).toBe(1);

    expect((await admin.delete(`/admin/exams/${id}`)).status).toBe(200);
    expect((await call('get', '/exams?year=2020')).body.total).toBe(0);
    expectError(await admin.get(`/admin/exams/${id}`), 404, 'NOT_FOUND');
    expectError(await admin.delete(`/admin/exams/${id}`), 404, 'NOT_FOUND');
  });
});

it('tải tệp lên, audio tua được', async () => {
  const content = randomBytes(1000);
  const upload = (contentType: string) =>
    raw()
      .post('/api/v1/admin/media')
      .set('Authorization', `Bearer ${admin.token}`)
      .attach('file', content, { filename: '../../a.mp3', contentType });
  const { status, body } = await upload('audio/mpeg');
  expect(status).toBe(201);
  expect(body).toMatchObject({ bytes: 1000, type: 'audio' });
  const { pathname } = new URL(body.url);
  const part = await raw().get(pathname).set('Range', 'bytes=100-199').buffer(true);
  await rm(path.join(UPLOAD_DIR, path.basename(pathname)));
  expect(part.status).toBe(206);
  expect(part.headers['content-range']).toBe('bytes 100-199/1000');

  // DB chỉ lưu đường dẫn, link trả ra ghép với PUBLIC_URL.
  const exam = (
    await admin.post('/admin/exams', { title: 'Đề media', year: 2026, type: 'listening', source: 'x' })
  ).body;
  const group = (await admin.post(`/admin/exams/${exam.id}/groups`, { partNo: 2, audioUrl: body.url })).body;
  expect(group.audioUrl).toBe(body.url);
  expect((await QuestionGroup.findById(group.id).lean())!.audioUrl).toBe(pathname);
  const external = 'https://cdn.example.com/uploads/a.mp3';
  const patched = await admin.patch(`/admin/groups/${group.id}`, { audioUrl: external, imageUrl: pathname });
  expect(patched.body).toMatchObject({ audioUrl: external, imageUrl: body.url });
  for (const audioUrl of ['javascript:alert(1)', '/uploads/../.env', '/etc/passwd', 'ftp://x.com/a.mp3']) {
    expectError(await admin.patch(`/admin/groups/${group.id}`, { audioUrl }), 400, 'VALIDATION_ERROR');
  }

  expectError((await upload('text/html')) as never, 400, 'VALIDATION_ERROR');
  expectError(await admin.post('/admin/media'), 400, 'VALIDATION_ERROR');
  const truncated = await raw()
    .post('/api/v1/admin/media')
    .set('Authorization', `Bearer ${admin.token}`)
    .set('Content-Type', 'multipart/form-data; boundary=x')
    .send('--x\r\nContent-Disposition: form-data; name="file"; filename="a.mp3"\r\n\r\nabc');
  expectError(truncated as never, 400, 'VALIDATION_ERROR');
});

it('BS-12.3 khóa, mở khóa tài khoản; không tự khóa mình', async () => {
  const target = await newUser();
  const setStatus = (id: string, status: string) => admin.patch(`/admin/users/${id}/status`, { status });
  expect((await admin.get(`/admin/users?q=${target.email.toUpperCase()}`)).body.total).toBe(1);
  expect((await setStatus(target.id, 'locked')).body.status).toBe('locked');
  expectError(await target.get('/me'), 403, 'ACCOUNT_DISABLED');
  await setStatus(target.id, 'active');
  expect((await target.get('/me')).status).toBe(200);
  expectError(await setStatus(admin.id, 'locked'), 400, 'VALIDATION_ERROR');
});

describe('hạ tầng', () => {
  it('lỗi theo một định dạng chung', async () => {
    expectError(await call('get', '/khong-co'), 404, 'NOT_FOUND');
    const broken = await raw()
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":');
    expectError(broken as never, 400, 'VALIDATION_ERROR');
    const huge = await call('post', '/auth/login', undefined, { email: 'x'.repeat(300_000) });
    expectError(huge, 413, 'VALIDATION_ERROR');
    expectError(
      await call('post', '/auth/login', undefined, { email: { $ne: null }, password: 'x' }),
      400,
      'VALIDATION_ERROR',
    );
  });

  it('/health, /docs', async () => {
    expect((await raw().get('/health')).body).toEqual({ status: 'ok' });
    expect((await raw().get('/docs/')).status).toBe(200);
  });
});
