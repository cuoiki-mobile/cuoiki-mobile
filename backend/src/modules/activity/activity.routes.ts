import { dateOut, idOut } from '../../lib/dto.js';
import { ApiRouter, ok, okResponse } from '../../lib/route.js';
import { dateQuery, idParams, localDate, z } from '../../lib/zod.js';
import { vietnamDate } from '../../lib/date.js';
import * as service from './activity.service.js';

const api = new ApiRouter('Trang chủ, Hôm nay');
const params = idParams;

const goalDto = z
  .strictObject({ id: idOut, date: dateOut, content: z.string(), done: z.boolean() })
  .openapi('DailyGoal');
const goalContent = z.string().trim().min(1, 'Nội dung không được để trống').max(200);

api.add(
  'get',
  '/home',
  {
    access: 'user',
    summary: 'Số liệu Trang chủ',
    query: dateQuery,
    response: z.strictObject({
      date: dateOut,
      displayName: z.string(),
      streak: z.number(),
      studiedToday: z.boolean(),
      totalStudySeconds: z.number(),
      week: z
        .array(z.strictObject({ date: dateOut, studySeconds: z.number(), active: z.boolean() }))
        .openapi({ description: 'Bảy ngày từ thứ Hai đến Chủ nhật' }),
      xp: z.strictObject({
        total: z.number(),
        today: z.number(),
        level: z.number(),
        xpInLevel: z.number(),
        xpPerLevel: z.number(),
      }),
      goal: z
        .strictObject({
          targetScore: z.number(),
          targetDate: dateOut.nullable(),
          daysLeft: z.number().nullable(),
          currentScore: z.number().nullable().openapi({ description: 'Tổng điểm lượt thi gần nhất' }),
          percent: z.number(),
        })
        .nullable(),
      weakPart: z
        .strictObject({ partNo: z.number(), done: z.number(), accuracy: z.number() })
        .nullable()
        .openapi({ description: 'null khi chưa đủ dữ liệu' }),
      dueCards: z.number(),
      unreadNotifications: z.number(),
    }),
  },
  ({ user, query }) => service.home(user, query.date),
);

api.add(
  'get',
  '/today',
  {
    access: 'user',
    summary: 'Ba nhiệm vụ trong ngày và mục tiêu tự đặt',
    query: dateQuery,
    response: z.strictObject({
      date: dateOut,
      streak: z.number(),
      xpToday: z.number(),
      studySeconds: z.number(),
      studyGoalSeconds: z.number(),
      dueCards: z.number(),
      tasks: z.array(
        z.strictObject({
          key: z.enum(['review_cards', 'study_30_minutes', 'take_exam']),
          done: z.boolean(),
        }),
      ),
      tasksDone: z.number(),
      tasksTotal: z.number(),
      goals: z.array(goalDto),
    }),
  },
  ({ user, query }) => service.today(user, query.date),
);

api.add(
  'post',
  '/study-sessions',
  {
    access: 'user',
    summary: 'Gửi 1-100 phiên học, gửi lặp không bị tính hai lần',
    body: z.object({ sessions: z.array(z.unknown()).min(1).max(100) }),
    bodyDoc: z.object({ sessions: z.array(service.sessionItem).min(1).max(100) }),
    response: z.strictObject({
      results: z.array(
        z.strictObject({ id: z.string().nullable(), status: z.enum(['applied', 'ignored', 'rejected']) }),
      ),
    }),
  },
  ({ user, body }) => service.addStudySessions(user._id, body.sessions),
);

api.add(
  'post',
  '/goals',
  {
    access: 'user',
    summary: 'Thêm mục tiêu của ngày',
    body: z.object({ date: localDate.optional(), content: goalContent }),
    response: goalDto,
    status: 201,
  },
  ({ user, body }) => service.addGoal(user._id, { content: body.content, date: body.date ?? vietnamDate() }),
);

api.add(
  'patch',
  '/goals/:id',
  {
    access: 'user',
    summary: 'Sửa nội dung, đánh dấu xong',
    params,
    body: z.object({ content: goalContent, done: z.boolean() }).partial(),
    response: goalDto,
  },
  ({ user, params, body }) => service.editGoal(user._id, params.id, body),
);

api.add(
  'delete',
  '/goals/:id',
  { access: 'user', summary: 'Xóa mục tiêu', params, response: okResponse },
  async ({ user, params }) => {
    await service.deleteGoal(user._id, params.id);
    return ok;
  },
);

export default api.router;
