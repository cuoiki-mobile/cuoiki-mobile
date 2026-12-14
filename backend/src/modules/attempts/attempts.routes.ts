import { dateTimeOut, groupDto, idOut, questionDto } from '../../lib/dto.js';
import { ApiRouter, paged } from '../../lib/route.js';
import { label, objectId, pageQuery, uuid, z } from '../../lib/zod.js';
import * as service from './attempts.service.js';

const api = new ApiRouter('Thi thử');
const params = z.object({ id: uuid });

const scores = {
  scoreListening: z.number().nullable(),
  scoreReading: z.number().nullable(),
  scoreTotal: z.number().nullable().openapi({ description: 'null khi đề chỉ có một phần (BR-02)' }),
};
const attemptDto = z
  .strictObject({
    id: z.string(),
    examId: idOut,
    examTitle: z.string(),
    contentVersion: z.number(),
    startedAt: dateTimeOut,
    submittedAt: dateTimeOut,
    timeSpentSec: z.number(),
    autoSubmitted: z.boolean(),
    ...scores,
    summary: z.strictObject({
      correct: z.number(),
      wrong: z.number(),
      blank: z.number(),
      byPart: z.array(z.strictObject({ partNo: z.number(), correct: z.number(), total: z.number() })),
    }),
  })
  .openapi('Attempt');

api.add(
  'put',
  '/attempts/:id',
  {
    access: 'user',
    summary: 'Nộp bài thi. Gọi lại cùng UUID thì trả cùng kết quả',
    params,
    body: service.submitBody,
    response: attemptDto,
  },
  ({ user, params, body }) => service.submitAttempt(params.id, user._id, body),
);

api.add(
  'get',
  '/attempts',
  {
    access: 'user',
    summary: 'Lịch sử thi, mới nhất trước',
    query: pageQuery.extend({ examId: objectId.optional() }),
    response: paged(attemptDto),
  },
  ({ user, query }) => service.listAttempts(user._id, query),
);

// Đứng trước /attempts/:id, nếu không `stats` bị hiểu là id.
api.add(
  'get',
  '/attempts/stats',
  {
    access: 'user',
    summary: 'Dữ liệu biểu đồ điểm (cũ đến mới, tối đa 100 lượt gần nhất) và số đề đã thi',
    query: z.object({ examId: objectId.optional() }),
    response: z.strictObject({
      attemptCount: z.number(),
      examCount: z.number(),
      bestScore: z.number().nullable(),
      points: z.array(
        z.strictObject({
          attemptId: z.string(),
          examTitle: z.string(),
          submittedAt: dateTimeOut,
          ...scores,
        }),
      ),
    }),
  },
  ({ user, query }) => service.attemptStats(user._id, query.examId),
);

api.add(
  'get',
  '/attempts/:id',
  {
    access: 'user',
    summary: 'Chi tiết một lượt thi, đáp án tại lúc nộp',
    params,
    response: attemptDto.extend({
      groups: z.array(groupDto),
      answers: z.array(
        questionDto.extend({ chosen: label.nullable(), isCorrect: z.boolean(), flagged: z.boolean() }),
      ),
    }),
  },
  ({ user, params }) => service.attemptDetail(params.id, user._id),
);

export default api.router;
