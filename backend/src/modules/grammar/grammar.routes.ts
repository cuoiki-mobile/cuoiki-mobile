import { dateTimeOut, idOut, myQuestionDto, progressDto } from '../../lib/dto.js';
import { ApiRouter, ok, okResponse, paged } from '../../lib/route.js';
import { difficulty, idParams, keyword, pageQuery, z } from '../../lib/zod.js';
import { resetProgress } from '../practice/practice.service.js';
import * as service from './grammar.service.js';

const api = new ApiRouter('Ngữ pháp');
const params = idParams;

const topicDto = z
  .strictObject({
    id: idOut,
    title: z.string(),
    orderNo: z.number(),
    lessonCount: z.number(),
    progress: progressDto,
  })
  .openapi('GrammarTopic');
const questionList = z.strictObject({ questions: z.array(myQuestionDto) });

api.add(
  'get',
  '/grammar/topics',
  {
    access: 'user',
    summary: 'Chủ đề ngữ pháp kèm tiến độ',
    query: pageQuery.extend({ q: keyword }),
    response: paged(topicDto),
  },
  ({ user, query }) => service.listTopics(user._id, query),
);

api.add(
  'get',
  '/grammar/topics/:id',
  {
    access: 'user',
    summary: 'Bài lý thuyết và trạng thái đã học',
    params,
    response: topicDto.extend({
      lessons: z.array(
        z.strictObject({
          id: idOut,
          title: z.string(),
          content: z.string(),
          learnedAt: dateTimeOut.nullable(),
        }),
      ),
    }),
  },
  ({ user, params }) => service.topicDetail(user._id, params.id),
);

api.add(
  'get',
  '/grammar/topics/:id/questions',
  {
    access: 'user',
    summary: 'Câu hỏi của chủ đề',
    params,
    query: z.object({ difficulty: difficulty.optional() }),
    response: questionList,
  },
  ({ user, params, query }) => service.topicQuestions(user._id, params.id, query.difficulty),
);

api.add(
  'get',
  '/grammar/questions/random',
  { access: 'user', summary: '10 câu ngẫu nhiên', response: questionList },
  ({ user }) => service.randomQuestions(user._id),
);

api.add(
  'put',
  '/grammar/lessons/:id/learned',
  { access: 'user', summary: 'Đánh dấu bài đã học', params, response: okResponse },
  async ({ user, params }) => {
    await service.markLearned(user._id, params.id);
    return ok;
  },
);

api.add(
  'delete',
  '/grammar/lessons/:id/learned',
  { access: 'user', summary: 'Bỏ đánh dấu đã học', params, response: okResponse },
  async ({ user, params }) => {
    await service.unmarkLearned(user._id, params.id);
    return ok;
  },
);

api.add(
  'delete',
  '/grammar/topics/:id/progress',
  { access: 'user', summary: 'Xóa tiến độ chủ đề', params, response: okResponse },
  async ({ user, params }) => {
    await resetProgress(user._id, { topicId: params.id });
    return ok;
  },
);

export default api.router;
