import type { IExam, IQuestion, IQuestionGroup } from '../models/index.js';
import { toPublicUrlOrNull } from './media-url.js';
import { difficulty, examType, label, z } from './zod.js';

/** Hình dạng dữ liệu trả về, dùng chung cho nhiều module. */
export const idOut = z.string().openapi({ example: '665f0c2a9d1e4b0012345678' });
export const dateTimeOut = z.iso.datetime();
export const dateOut = z.iso.date();

export const progressDto = z
  .strictObject({
    done: z.number(),
    correct: z.number(),
    wrong: z.number(),
    total: z.number(),
    percent: z.number().openapi({ description: 'Số câu đã làm / tổng số câu (BR-13)' }),
    accuracy: z.number().openapi({ description: 'Số câu đúng / số câu đã làm (BR-13)' }),
  })
  .openapi('Progress');
export type Progress = z.output<typeof progressDto>;

const ratio = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

export const toProgress = (total: number, { done, correct } = { done: 0, correct: 0 }): Progress => ({
  done,
  correct,
  wrong: done - correct,
  total,
  percent: ratio(done, total),
  accuracy: ratio(correct, done),
});

export const groupDto = z
  .strictObject({
    id: idOut,
    partNo: z.number(),
    passage: z.string().nullable(),
    imageUrl: z.string().nullable(),
    audioUrl: z.string().nullable(),
    transcript: z.string().nullable(),
  })
  .openapi('QuestionGroup');

export const toGroup = (group: IQuestionGroup) => ({
  id: group._id,
  partNo: group.partNo,
  passage: group.passage,
  imageUrl: toPublicUrlOrNull(group.imageUrl),
  audioUrl: toPublicUrlOrNull(group.audioUrl),
  transcript: group.transcript,
});

const questionShape = {
  id: idOut,
  examId: idOut.nullable(),
  partNo: z.number().nullable(),
  topicId: idOut.nullable(),
  orderNo: z.number(),
  groupId: idOut.nullable(),
  content: z.string(),
  options: z.array(z.strictObject({ label, text: z.string() })),
  correctOption: label,
  explanation: z.string(),
  difficulty,
};
export const questionDto = z.strictObject(questionShape).openapi('Question');

/** Câu hỏi kèm trạng thái của người đang đăng nhập. */
export const myQuestionDto = z
  .strictObject({
    ...questionShape,
    isBookmarked: z.boolean(),
    myAnswer: z
      .strictObject({ chosen: label, isCorrect: z.boolean(), answeredAt: dateTimeOut })
      .nullable()
      .openapi({ description: 'Lần trả lời gần nhất, null nếu chưa làm' }),
  })
  .openapi('MyQuestion');

export const toQuestion = (question: IQuestion) => ({
  id: question._id,
  examId: question.examId,
  partNo: question.partNo,
  topicId: question.topicId,
  orderNo: question.orderNo,
  groupId: question.groupId,
  content: question.content,
  options: question.options.map(({ label, text }) => ({ label, text })),
  correctOption: question.correctOption,
  explanation: question.explanation,
  difficulty: question.difficulty,
});

const examShape = {
  id: idOut,
  setName: z.string().nullable(),
  title: z.string(),
  year: z.number(),
  type: examType,
  totalQuestions: z.number(),
  durationMin: z.number(),
  coverUrl: z.string().nullable(),
  parts: z.array(z.strictObject({ partNo: z.number(), questionCount: z.number() })),
  contentVersion: z.number(),
  packageBytes: z.number(),
  source: z.string(),
};
export const examDto = z.strictObject(examShape).openapi('Exam');
export const examWithProgressDto = z
  .strictObject({
    ...examShape,
    progress: progressDto.nullable().openapi({ description: 'null khi xem với tư cách khách' }),
  })
  .openapi('ExamWithProgress');
export const adminExamDto = z
  .strictObject({
    ...examShape,
    status: z.enum(['draft', 'published']),
    publishedAt: dateTimeOut.nullable(),
    updatedAt: dateTimeOut,
  })
  .openapi('AdminExam');

export const toExam = (exam: IExam, setNames: Map<string, string>) => ({
  id: exam._id,
  setName: (exam.setId && setNames.get(exam.setId.toString())) ?? null,
  title: exam.title,
  year: exam.year,
  type: exam.type,
  totalQuestions: exam.totalQuestions,
  durationMin: exam.durationMin,
  coverUrl: toPublicUrlOrNull(exam.coverUrl),
  parts: exam.parts.map(({ partNo, questionCount }) => ({ partNo, questionCount })),
  contentVersion: exam.contentVersion,
  packageBytes: exam.packageBytes,
  source: exam.source,
});
