import { dateOut, idOut } from '../../lib/dto.js';
import { localDate, z } from '../../lib/zod.js';
import type { IUser } from '../../models/index.js';

const settingsShape = {
  remindEnabled: z.boolean(),
  remindTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'cần dạng HH:mm'),
  newExamNotify: z.boolean(),
  theme: z.enum(['light', 'dark', 'system']),
  fontSize: z.enum(['small', 'medium', 'large']),
};
export const settingsDto = z.strictObject(settingsShape).openapi('Settings');
export const settingsBody = z.object(settingsShape).partial();

/** BR-11 */
const targetScore = z
  .number()
  .refine(
    (value) => value >= 10 && value <= 990 && value % 5 === 0,
    'Mục tiêu phải từ 10 đến 990 và là bội số của 5',
  )
  .openapi({ minimum: 10, maximum: 990, multipleOf: 5 });

export const profileBody = z
  .object({
    displayName: z.string().trim().min(1).max(60),
    targetScore: targetScore.nullable(),
    targetDate: localDate.nullable(),
  })
  .partial();

export const meDto = z
  .strictObject({
    id: idOut,
    email: z.string(),
    displayName: z.string(),
    role: z.enum(['user', 'admin']),
    targetScore: z.number().nullable(),
    targetDate: dateOut.nullable(),
    totalXp: z.number(),
    settings: settingsDto,
  })
  .openapi('Me');

export const toMe = (user: IUser) => ({
  id: user._id,
  email: user.email,
  displayName: user.displayName,
  role: user.role,
  targetScore: user.targetScore,
  targetDate: user.targetDate,
  totalXp: user.totalXp,
  settings: {
    remindEnabled: user.settings.remindEnabled,
    remindTime: user.settings.remindTime,
    newExamNotify: user.settings.newExamNotify,
    theme: user.settings.theme,
    fontSize: user.settings.fontSize,
  },
});
