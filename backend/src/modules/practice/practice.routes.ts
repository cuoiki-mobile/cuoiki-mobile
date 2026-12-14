import { groupDto, myQuestionDto, progressDto } from '../../lib/dto.js';
import { ApiRouter, ok, okResponse } from '../../lib/route.js';
import { difficulty, objectId, pageQuery, z } from '../../lib/zod.js';
import * as service from './practice.service.js';
import { overallProgress } from './progress.js';

const api = new ApiRouter('Luyện tập');
const source = z.enum(['exam', 'grammar']);

const questionPage = z.strictObject({
  items: z.array(myQuestionDto),
  groups: z.array(groupDto),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

api.add(
  'post',
  '/practice/answers',
  {
    access: 'user',
    summary: 'Gửi 1-100 câu trả lời, gửi lặp không bị tính hai lần',
    body: z.object({ answers: z.array(z.unknown()).min(1).max(100) }),
    bodyDoc: z.object({ answers: z.array(service.answerItem).min(1).max(100) }),
    response: z.strictObject({
      results: z.array(
        z.strictObject({
          questionId: z.string().nullable(),
          status: z.enum(['applied', 'ignored', 'rejected']),
          isCorrect: z.boolean().nullable(),
          xpEarned: z.number(),
        }),
      ),
      totalXp: z.number(),
    }),
  },
  ({ user, body }) => service.submitAnswers(user._id, body.answers),
);

api.add(
  'get',
  '/practice/wrong',
  {
    access: 'user',
    summary: 'Câu đang sai theo lần trả lời gần nhất',
    query: pageQuery.extend({
      source: source.optional(),
      topicId: objectId.optional(),
      examId: objectId.optional(),
    }),
    response: questionPage,
  },
  ({ user, query }) => service.wrongQuestions(user._id, query),
);

api.add(
  'get',
  '/practice/progress',
  {
    access: 'user',
    summary: 'Đã làm, đúng, % theo Part và độ khó',
    query: z.object({ source: source.default('exam') }),
    response: z.strictObject({
      overall: progressDto,
      byPart: z.array(progressDto.extend({ partNo: z.number() })),
      byDifficulty: z.array(progressDto.extend({ difficulty })),
    }),
  },
  ({ user, query }) => overallProgress(user._id, query.source),
);

api.add(
  'get',
  '/bookmarks',
  { access: 'user', summary: 'Câu đã đánh dấu', query: pageQuery, response: questionPage },
  ({ user, query }) => service.bookmarkedQuestions(user._id, query),
);

const params = z.object({ questionId: objectId });

api.add(
  'put',
  '/bookmarks/:questionId',
  { access: 'user', summary: 'Đánh dấu câu', params, response: okResponse },
  async ({ user, params }) => {
    await service.addBookmark(user._id, params.questionId);
    return ok;
  },
);

api.add(
  'delete',
  '/bookmarks/:questionId',
  { access: 'user', summary: 'Bỏ đánh dấu câu', params, response: okResponse },
  async ({ user, params }) => {
    await service.removeBookmark(user._id, params.questionId);
    return ok;
  },
);

export default api.router;
