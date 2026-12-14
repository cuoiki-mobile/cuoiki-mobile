import {
  examDto,
  examWithProgressDto,
  groupDto,
  idOut,
  myQuestionDto,
  progressDto,
  questionDto,
} from '../../lib/dto.js';
import { ApiRouter, ok, okResponse, paged } from '../../lib/route.js';
import { difficulty, examType, idParams, keyword, pageQuery, partQuery, z } from '../../lib/zod.js';
import { resetProgress } from '../practice/practice.service.js';
import * as service from './exams.service.js';

const api = new ApiRouter('Đề thi');
const params = idParams;

api.add(
  'get',
  '/exams',
  {
    access: 'optional',
    summary: 'Danh sách đề đã xuất bản',
    query: pageQuery.extend({
      year: z.coerce.number().int().optional(),
      part: partQuery,
      type: examType.optional(),
      q: keyword,
    }),
    response: paged(examWithProgressDto),
  },
  ({ user, query }) => service.listExams(query, user?._id),
);

api.add(
  'get',
  '/exams/years',
  {
    access: 'guest',
    summary: 'Các năm kèm số đề',
    response: z.strictObject({
      total: z.number(),
      years: z.array(z.strictObject({ year: z.number(), count: z.number() })),
    }),
  },
  () => service.listYears(),
);

api.add(
  'get',
  '/exams/:id',
  {
    access: 'optional',
    summary: 'Chi tiết đề',
    params,
    response: examWithProgressDto.extend({
      partProgress: z.array(progressDto.extend({ partNo: z.number() })).nullable(),
    }),
  },
  ({ user, params }) => service.examDetail(params.id, user?._id),
);

api.add(
  'get',
  '/exams/:id/questions',
  {
    access: 'user',
    summary: 'Câu hỏi của đề, kèm đáp án và câu trả lời gần nhất',
    params,
    query: z.object({
      part: partQuery,
      difficulty: difficulty.optional(),
      filter: z.enum(['wrong']).optional(),
    }),
    response: z.strictObject({
      examId: idOut,
      contentVersion: z.number(),
      groups: z.array(groupDto),
      questions: z.array(myQuestionDto),
    }),
  },
  ({ user, params, query }) => service.examQuestions(params.id, user._id, query),
);

api.add(
  'get',
  '/exams/:id/package',
  {
    access: 'user',
    summary: 'Gói offline',
    params,
    response: z.strictObject({
      exam: examDto,
      groups: z.array(groupDto),
      questions: z.array(questionDto),
      files: z.array(
        z.strictObject({ url: z.string(), bytes: z.number(), type: z.enum(['image', 'audio']) }),
      ),
    }),
  },
  ({ params }) => service.examPackage(params.id),
);

api.add(
  'delete',
  '/exams/:id/progress',
  { access: 'user', summary: 'Xóa tiến độ luyện tập của đề', params, response: okResponse },
  async ({ user, params }) => {
    await resetProgress(user._id, { examId: params.id });
    return ok;
  },
);

export default api.router;
