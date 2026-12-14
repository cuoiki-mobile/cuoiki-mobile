import { dateOut, idOut } from '../../lib/dto.js';
import { ApiRouter, ok, okResponse, paged } from '../../lib/route.js';
import { dateQuery, idParams, keyword, objectId, pageQuery, queryFlag, z } from '../../lib/zod.js';
import * as service from './vocab.service.js';

const api = new ApiRouter('Từ vựng');
const params = idParams;

const wordDto = z
  .strictObject({
    id: idOut,
    topicId: idOut.nullable(),
    isMine: z.boolean(),
    word: z.string(),
    ipa: z.string(),
    meaning: z.string(),
    example: z.string(),
    status: z.enum(['new', 'learning', 'known']),
    isFavorite: z.boolean(),
    boxLevel: z.number().nullable(),
    nextReview: dateOut.nullable(),
  })
  .openapi('Word');

const topicDto = z
  .strictObject({
    id: idOut,
    setId: idOut,
    name: z.string(),
    wordCount: z.number(),
    knownCount: z.number(),
    learningCount: z.number(),
  })
  .openapi('VocabTopic');

const text = (max: number) => z.string().trim().max(max);
const wordBody = z.object({
  word: text(100).min(1),
  meaning: text(500).min(1),
  ipa: text(100).optional(),
  example: text(1000).optional(),
});

api.add(
  'get',
  '/vocab/sets',
  {
    access: 'user',
    summary: 'Các bộ từ',
    response: z.strictObject({
      items: z.array(
        z.strictObject({ id: idOut, name: z.string(), topicCount: z.number(), wordCount: z.number() }),
      ),
    }),
  },
  () => service.listSets(),
);

api.add(
  'get',
  '/vocab/topics',
  {
    access: 'user',
    summary: 'Chủ đề từ kèm số từ đã thuộc, đang học',
    query: pageQuery.extend({ setId: objectId.optional(), q: keyword }),
    response: paged(topicDto),
  },
  ({ user, query }) => service.listTopics(user._id, query),
);

api.add(
  'get',
  '/vocab/topics/:id/words',
  {
    access: 'user',
    summary: 'Từ trong chủ đề kèm trạng thái',
    params,
    response: z.strictObject({ topic: topicDto, words: z.array(wordDto) }),
  },
  ({ user, params }) => service.topicWords(user._id, params.id),
);

api.add(
  'get',
  '/vocab/due',
  {
    access: 'user',
    summary: 'Từ đến hạn ôn',
    query: pageQuery.extend(dateQuery.shape),
    response: paged(wordDto).extend({ date: dateOut }),
  },
  ({ user, query }) => service.dueWords(user._id, query),
);

api.add(
  'get',
  '/vocab/words',
  {
    access: 'user',
    summary: 'Từ đã học, yêu thích hoặc tự thêm. Các bộ lọc kết hợp được với nhau',
    query: pageQuery.extend({
      status: z.enum(['learning', 'known']).optional(),
      favorite: queryFlag,
      mine: queryFlag,
    }),
    response: paged(wordDto),
  },
  ({ user, query }) =>
    service.myWords(user._id, {
      ...query,
      favorite: query.favorite === 'true',
      mine: query.mine === 'true',
    }),
);

api.add(
  'post',
  '/vocab/reviews',
  {
    access: 'user',
    summary: 'Gửi 1-100 lần ôn, gửi lặp không bị tính hai lần',
    body: z.object({ reviews: z.array(z.unknown()).min(1).max(100) }),
    bodyDoc: z.object({ reviews: z.array(service.reviewItem).min(1).max(100) }),
    response: z.strictObject({
      results: z.array(
        z.strictObject({
          vocabId: z.string().nullable(),
          status: z.enum(['applied', 'ignored', 'rejected']),
          boxLevel: z.number().nullable(),
          nextReview: dateOut.nullable(),
        }),
      ),
    }),
  },
  ({ user, body }) => service.submitReviews(user._id, body.reviews),
);

for (const [method, isFavorite, summary] of [
  ['put', true, 'Yêu thích'],
  ['delete', false, 'Bỏ yêu thích'],
] as const) {
  api.add(
    method,
    '/vocab/words/:id/favorite',
    { access: 'user', summary, params, response: okResponse },
    async ({ user, params }) => {
      await service.setFavorite(user._id, params.id, isFavorite);
      return ok;
    },
  );
}

api.add(
  'post',
  '/vocab/words',
  { access: 'user', summary: 'Thêm từ cá nhân', body: wordBody, response: wordDto, status: 201 },
  ({ user, body }) => service.addWord(user._id, body),
);

api.add(
  'patch',
  '/vocab/words/:id',
  { access: 'user', summary: 'Sửa từ của mình', params, body: wordBody.partial(), response: wordDto },
  ({ user, params, body }) => service.editWord(user._id, params.id, body),
);

api.add(
  'delete',
  '/vocab/words/:id',
  { access: 'user', summary: 'Xóa từ của mình', params, response: okResponse },
  async ({ user, params }) => {
    await service.deleteWord(user._id, params.id);
    return ok;
  },
);

api.add(
  'get',
  '/vocab/games/matching',
  {
    access: 'user',
    summary: 'Tối đa 8 cặp từ và nghĩa cho trò ghép cặp',
    query: z.object({ topicId: objectId.optional() }),
    response: z.strictObject({
      pairs: z.array(z.strictObject({ vocabId: idOut, word: z.string(), meaning: z.string() })),
    }),
  },
  ({ query }) => service.matchingGame(query.topicId),
);

export default api.router;
