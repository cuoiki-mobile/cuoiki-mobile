import { env } from '../../config/env.js';
import { adminExamDto, dateTimeOut, groupDto, idOut, questionDto, toQuestion } from '../../lib/dto.js';
import { ApiRouter, ok, okResponse, paged } from '../../lib/route.js';
import {
  difficulty,
  examType,
  idParams,
  keyword,
  label,
  objectId,
  pageQuery,
  partNo,
  z,
} from '../../lib/zod.js';
import * as service from './admin.service.js';
import * as editor from './exam-editor.js';
import { examFile, importExam } from './import-exam.js';
import { receiveFile, saveMedia } from './media.js';

const api = new ApiRouter('Quản trị');
const access = 'admin' as const;
const params = idParams;

const url = z.url({ protocol: /^https?$/ }).max(1000);
const text = z.string().max(20_000);
const bytes = z.number().int().min(0);

const examShape = {
  title: z.string().trim().min(1).max(200),
  setName: z.string().trim().min(1).max(100).nullable(),
  year: z.number().int().min(2000).max(2100),
  type: examType,
  durationMin: z.number().int().min(1).max(300),
  coverUrl: url.nullable(),
  source: z.string().trim().min(1).max(300),
};
const createExamBody = z.object({
  ...examShape,
  setName: examShape.setName.default(null),
  coverUrl: examShape.coverUrl.default(null),
  durationMin: examShape.durationMin
    .optional()
    .openapi({ description: 'Mặc định 120 phút với đề đầy đủ, 75 với đề Đọc, 45 với đề Nghe' }),
});

const groupShape = {
  passage: text.nullable(),
  imageUrl: url.nullable(),
  imageBytes: bytes,
  audioUrl: url.nullable(),
  audioBytes: bytes,
  transcript: text.nullable(),
};
const createGroupBody = z.object({
  partNo,
  passage: groupShape.passage.default(null),
  imageUrl: groupShape.imageUrl.default(null),
  imageBytes: bytes.default(0),
  audioUrl: groupShape.audioUrl.default(null),
  audioBytes: bytes.default(0),
  transcript: groupShape.transcript.default(null),
});

const questionShape = {
  orderNo: z.number().int().min(1).max(1000),
  groupId: objectId.nullable(),
  content: text,
  options: z.array(z.object({ label, text })).max(4),
  correctOption: label,
  explanation: text,
  difficulty,
};
const createQuestionBody = z.object({
  ...questionShape,
  partNo,
  groupId: questionShape.groupId.default(null),
  content: text.default(''),
  explanation: text.default(''),
  difficulty: difficulty.default('medium'),
});

const adminGroupDto = groupDto
  .extend({ imageBytes: z.number(), audioBytes: z.number() })
  .openapi('AdminGroup');
const examDetailDto = adminExamDto.extend({
  errors: z.array(z.string()).openapi({ description: 'Lý do chưa xuất bản được, rỗng nếu đủ điều kiện' }),
  warnings: z
    .array(z.string())
    .openapi({ description: 'Câu thiếu audio, ảnh, đoạn văn; không chặn xuất bản' }),
  groups: z.array(adminGroupDto),
  questions: z.array(questionDto),
});

api.add(
  'post',
  '/admin/exams/import',
  {
    access,
    summary: 'Nhập cả đề từ JSON. Cùng mã thì cập nhật đề cũ',
    body: z.unknown(),
    bodyDoc: examFile,
    bodyLimit: '5mb',
    response: z.strictObject({ created: z.boolean(), contentChanged: z.boolean(), exam: examDetailDto }),
  },
  async ({ body }) => {
    const { examId, created, contentChanged } = await importExam(body);
    return { created, contentChanged, exam: await service.examDetail(examId) };
  },
);

api.add(
  'post',
  '/admin/exams',
  { access, summary: 'Tạo đề nháp', body: createExamBody, response: examDetailDto, status: 201 },
  async ({ body }) => service.examDetail(await editor.createExam(body)),
);

api.add(
  'get',
  '/admin/exams',
  {
    access,
    summary: 'Danh sách đề, gồm cả đề nháp',
    query: pageQuery.extend({
      q: keyword,
      status: z.enum(['draft', 'published']).optional(),
      type: examType.optional(),
      year: z.coerce.number().int().optional(),
    }),
    response: paged(adminExamDto),
  },
  ({ query }) => service.listExams(query),
);

api.add(
  'get',
  '/admin/exams/:id',
  { access, summary: 'Chi tiết đề kèm nhóm câu, câu hỏi, đáp án', params, response: examDetailDto },
  ({ params }) => service.examDetail(params.id),
);

api.add(
  'patch',
  '/admin/exams/:id',
  {
    access,
    summary: 'Sửa thông tin đề',
    params,
    body: z.object(examShape).partial(),
    response: examDetailDto,
  },
  async ({ params, body }) => {
    await editor.updateExam(params.id, body);
    return service.examDetail(params.id);
  },
);

api.add(
  'post',
  '/admin/exams/:id/publish',
  { access, summary: 'Kiểm tra đủ câu rồi xuất bản', params, response: examDetailDto },
  async ({ params }) => {
    await editor.publishExam(params.id);
    return service.examDetail(params.id);
  },
);

api.add(
  'delete',
  '/admin/exams/:id',
  { access, summary: 'Xóa mềm đề', params, response: okResponse },
  async ({ params }) => {
    await editor.deleteExam(params.id);
    return ok;
  },
);

api.add(
  'post',
  '/admin/exams/:id/groups',
  { access, summary: 'Thêm nhóm câu', params, body: createGroupBody, response: adminGroupDto, status: 201 },
  async ({ params, body }) => service.toAdminGroup(await editor.addGroup(params.id, body)),
);

api.add(
  'patch',
  '/admin/groups/:id',
  { access, summary: 'Sửa nhóm câu', params, body: z.object(groupShape).partial(), response: adminGroupDto },
  async ({ params, body }) => service.toAdminGroup(await editor.updateGroup(params.id, body)),
);

api.add(
  'delete',
  '/admin/groups/:id',
  { access, summary: 'Xóa nhóm chưa có câu hỏi', params, response: okResponse },
  async ({ params }) => {
    await editor.deleteGroup(params.id);
    return ok;
  },
);

api.add(
  'post',
  '/admin/exams/:id/questions',
  { access, summary: 'Thêm câu hỏi', params, body: createQuestionBody, response: questionDto, status: 201 },
  async ({ params, body }) => toQuestion(await editor.addQuestion(params.id, body)),
);

api.add(
  'patch',
  '/admin/questions/:id',
  {
    access,
    summary: 'Sửa câu, đáp án, giải thích. Muốn đổi Part thì xóa rồi thêm lại',
    params,
    body: z.object(questionShape).partial(),
    response: questionDto,
  },
  async ({ params, body }) => toQuestion(await editor.updateQuestion(params.id, body)),
);

api.add(
  'delete',
  '/admin/questions/:id',
  { access, summary: 'Xóa mềm câu. Đề đang xuất bản chuyển về nháp', params, response: okResponse },
  async ({ params }) => {
    await editor.deleteQuestion(params.id);
    return ok;
  },
);

api.add(
  'post',
  '/admin/media',
  {
    access,
    summary: 'Tải lên một ảnh hoặc audio, tối đa 30 MB',
    multipart: z.object({ file: z.string().openapi({ format: 'binary' }) }),
    before: [receiveFile],
    response: z.strictObject({ url: z.string(), bytes: z.number(), type: z.enum(['image', 'audio']) }),
    status: 201,
  },
  ({ req }) => saveMedia(req.file, env.PUBLIC_URL ?? `${req.protocol}://${req.get('host')}`),
);

const userRow = z
  .strictObject({
    id: idOut,
    email: z.string(),
    displayName: z.string(),
    role: z.enum(['user', 'admin']),
    status: z.enum(['active', 'locked']),
    totalXp: z.number(),
    createdAt: dateTimeOut,
  })
  .openapi('AdminUser');

api.add(
  'get',
  '/admin/users',
  {
    access,
    summary: 'Tìm tài khoản theo email hoặc tên',
    query: pageQuery.extend({ q: keyword }),
    response: paged(userRow),
  },
  ({ query }) => service.listUsers(query),
);

api.add(
  'patch',
  '/admin/users/:id/status',
  {
    access,
    summary: 'Khóa, mở khóa tài khoản',
    params,
    body: z.object({ status: z.enum(['active', 'locked']) }),
    response: userRow,
  },
  ({ user, params, body }) => service.setUserStatus(user._id, params.id, body.status),
);

export default api.router;
