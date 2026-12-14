import info from '../../config/info.json' with { type: 'json' };
import { dateTimeOut, idOut } from '../../lib/dto.js';
import { ApiRouter, ok, okResponse, paged } from '../../lib/route.js';
import { idParams, pageQuery, z } from '../../lib/zod.js';
import { feedbackLimiter } from '../../middleware/rate-limit.js';
import * as service from './content.service.js';

const api = new ApiRouter('Nội dung khác');
const params = idParams;

api.add(
  'get',
  '/notifications',
  {
    access: 'user',
    summary: 'Thông báo và số chưa đọc',
    query: pageQuery,
    response: paged(
      z.strictObject({
        id: idOut,
        title: z.string(),
        body: z.string(),
        link: z.string().nullable(),
        isRead: z.boolean(),
        createdAt: dateTimeOut,
      }),
    ).extend({ unread: z.number() }),
  },
  ({ user, query }) => service.listNotifications(user._id, query),
);

api.add(
  'patch',
  '/notifications/:id/read',
  { access: 'user', summary: 'Đánh dấu đã đọc', params, response: okResponse },
  async ({ user, params }) => {
    await service.readNotification(user._id, params.id);
    return ok;
  },
);

const hits = z.array(z.strictObject({ id: idOut, title: z.string() }));

api.add(
  'get',
  '/search',
  {
    access: 'user',
    summary: 'Tìm đề, chủ đề ngữ pháp, chủ đề từ; mỗi loại tối đa 10 kết quả',
    query: z.object({ q: z.string().trim().min(1).max(100) }),
    response: z.strictObject({
      exams: z.array(z.strictObject({ id: idOut, title: z.string(), year: z.number() })),
      grammarTopics: hits,
      vocabTopics: hits,
    }),
  },
  ({ query }) => service.search(query.q),
);

const infoSection = { title: z.string(), content: z.string() };

api.add(
  'get',
  '/info',
  {
    access: 'guest',
    summary: 'Tuyển sinh, liên hệ, giới thiệu',
    response: z.strictObject({
      admission: z.strictObject(infoSection),
      contact: z.strictObject({
        ...infoSection,
        email: z.string().nullable(),
        phone: z.string().nullable(),
        address: z.string().nullable(),
      }),
      about: z.strictObject(infoSection),
    }),
  },
  () => info,
);

api.add(
  'post',
  '/feedback',
  {
    access: 'optional',
    summary: 'Gửi phản hồi',
    body: z.object({ content: z.string().trim().min(1, 'Nội dung không được để trống').max(2000) }),
    response: okResponse,
    status: 201,
    after: [feedbackLimiter],
  },
  async ({ user, body }) => {
    await service.addFeedback(user?._id ?? null, body.content);
    return ok;
  },
);

api.add(
  'get',
  '/videos',
  {
    access: 'user',
    summary: 'Video kèm vị trí đang xem',
    response: z.strictObject({
      items: z.array(
        z.strictObject({
          id: idOut,
          title: z.string(),
          url: z.string(),
          durationSec: z.number(),
          positionSec: z.number(),
        }),
      ),
    }),
  },
  ({ user }) => service.listVideos(user._id),
);

api.add(
  'put',
  '/videos/:id/progress',
  {
    access: 'user',
    summary: 'Lưu vị trí đang xem',
    params,
    body: z.object({ positionSec: z.number().min(0) }),
    response: okResponse,
  },
  async ({ user, params, body }) => {
    await service.saveVideoPosition(user._id, params.id, body.positionSec);
    return ok;
  },
);

export default api.router;
