import type { ClientSession, Types } from 'mongoose';
import { DEFAULT_DURATION_MIN } from '../../config/constants.js';
import { inTransaction } from '../../lib/db.js';
import { invalid, type FieldIssue } from '../../lib/errors.js';
import { mediaUrl } from '../../lib/media-url.js';
import { difficulty, examType, label, partNo, z } from '../../lib/zod.js';
import { Exam, Question, QuestionGroup, type IQuestion, type Label } from '../../models/index.js';
import { needsGroup, partsOf, questionErrors } from '../exams/structure.js';
import { refreshExam, toExamDoc } from './exam-editor.js';

export const code = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]{1,60}$/, 'mã chỉ gồm chữ thường, số và dấu gạch ngang');
const url = mediaUrl;
const text = z.string().max(20_000);

export const questionFile = z.object({
  orderNo: z.number().int().min(1).max(1000),
  content: text.default(''),
  options: z
    .strictObject({ A: text, B: text, C: text, D: text.optional() })
    .openapi({ description: 'Part 2 có A, B, C; các Part khác và câu ngữ pháp có đủ A, B, C, D' }),
  answer: label,
  explanation: text.default(''),
  difficulty: difficulty.default('medium'),
});
export type QuestionFile = z.output<typeof questionFile>;

export const examFile = z
  .object({
    kind: z.literal('exam').default('exam'),
    code: code.openapi({
      description: 'Nhập lại cùng mã thì cập nhật đề cũ',
      example: 'reading-2024-01',
    }),
    title: z.string().trim().min(1).max(200),
    setName: z.string().trim().min(1).max(100).nullable().default(null),
    year: z.number().int().min(2000).max(2100),
    type: examType,
    durationMin: z.number().int().min(1).max(300).optional(),
    source: z.string().trim().min(1, 'cần ghi nguồn đề (NFR-11)').max(300),
    coverUrl: url.nullable().default(null),
    groups: z
      .array(
        z.object({
          key: z.string().min(1).max(60),
          partNo,
          passage: text.nullable().default(null),
          imageUrl: url.nullable().default(null),
          imageBytes: z.number().int().min(0).default(0),
          audioUrl: url.nullable().default(null),
          audioBytes: z.number().int().min(0).default(0),
          transcript: text.nullable().default(null),
        }),
      )
      .max(300)
      .default([]),
    questions: z
      .array(questionFile.extend({ partNo, group: z.string().nullable().default(null) }))
      .min(1)
      .max(300),
  })
  .openapi('ExamFile');
type ExamFile = z.output<typeof examFile>;

export const toOptions = (options: QuestionFile['options']): IQuestion['options'] =>
  (Object.entries(options) as [Label, string | undefined][])
    .flatMap(([label, text]) => (text === undefined ? [] : [{ label, text }]))
    .sort((a, b) => a.label.localeCompare(b.label));

const valueAt = (root: unknown, path: PropertyKey[]) =>
  path.reduce<unknown>((node, key) => (node as Record<PropertyKey, unknown> | undefined)?.[key], root);

/** Gắn số câu vào thông báo lỗi, vì người soạn tìm theo số câu chứ không theo vị trí trong mảng. */
export function parseFile<T extends z.ZodType>(schema: T, raw: unknown): z.output<T> {
  const result = schema.safeParse(raw);
  if (result.success) return result.data;
  throw invalid(
    ...result.error.issues.map(({ path, message }) => {
      const at = path.lastIndexOf('questions');
      const index = path[at + 1];
      if (at < 0 || typeof index !== 'number') return { path: path.join('.') || 'body', message };
      const orderNo = valueAt(raw, [...path.slice(0, at + 2), 'orderNo']);
      const name = typeof orderNo === 'number' ? `Câu ${orderNo}` : `Câu ở vị trí thứ ${index + 1}`;
      const field = path.slice(at + 2).join('.');
      return { path: path.join('.'), message: `${name}: ${field ? `${field} ` : ''}${message}` };
    }),
  );
}

export const duplicates = <T>(values: T[]): T[] => [
  ...new Set(values.filter((value, index) => values.indexOf(value) !== index)),
];

/** Gom mọi lỗi rồi mới báo, để người soạn sửa một lần. */
export function parseExamFile(raw: unknown): ExamFile {
  const file = parseFile(examFile, raw);
  const issues: FieldIssue[] = [];
  const allowed = partsOf(file.type);
  const groupParts = new Map(file.groups.map((group) => [group.key, group.partNo]));
  for (const key of duplicates(file.groups.map((group) => group.key))) {
    issues.push({ path: 'groups', message: `Nhóm "${key}" bị trùng` });
  }
  for (const group of file.groups) {
    if (!allowed.includes(group.partNo) || !needsGroup(group.partNo)) {
      issues.push({ path: 'groups', message: `Nhóm "${group.key}": Part ${group.partNo} không hợp lệ` });
    }
  }
  for (const orderNo of duplicates(file.questions.map((question) => question.orderNo))) {
    issues.push({ path: 'questions', message: `Câu ${orderNo} bị trùng số thứ tự` });
  }
  file.questions.forEach((question, index) => {
    const { partNo, group, content, answer } = question;
    const options = toOptions(question.options);
    const errors = questionErrors({ partNo, content, options, correctOption: answer });
    if (!allowed.includes(partNo)) errors.push(`Part ${partNo} không thuộc loại đề này`);
    if (!needsGroup(partNo)) {
      if (group) errors.push('Part 5 không dùng nhóm câu');
    } else if (!group || groupParts.get(group) !== partNo) {
      errors.push(`cần một nhóm thuộc Part ${partNo}`);
    }
    for (const message of errors) {
      issues.push({ path: `questions.${index}`, message: `Câu ${question.orderNo}: ${message}` });
    }
  });
  if (issues.length) throw invalid(...issues);
  return file;
}

/** Có trường nào của `next` khác với bản đang lưu không. */
export const differs = (current: object, next: object) =>
  Object.entries(next).some(
    ([key, value]) =>
      JSON.stringify((current as Record<string, unknown>)[key] ?? null) !== JSON.stringify(value ?? null),
  );

/**
 * Nhập cả đề. Chạy lại thì cập nhật tại chỗ theo số câu và giữ nguyên id, để tiến độ của người học còn
 * đúng.
 */
export async function importExam(raw: unknown) {
  const file = parseExamFile(raw);
  return inTransaction(async (session) => {
    const doc = await toExamDoc(
      {
        title: file.title,
        setName: file.setName,
        year: file.year,
        type: file.type,
        durationMin: file.durationMin ?? DEFAULT_DURATION_MIN[file.type],
        coverUrl: file.coverUrl,
        source: file.source,
      },
      session,
    );
    const existing = await Exam.findOne({ importKey: file.code }, null, { session }).lean();
    let examId = existing?._id;
    if (!examId) {
      const [created] = await Exam.create([{ ...doc, importKey: file.code }], { session });
      examId = created!._id;
    }
    const version = existing ? existing.contentVersion + 1 : 1;
    const contentChanged = await syncContent(examId, file, version, session);
    await Exam.updateOne(
      { _id: examId },
      {
        ...doc,
        ...(contentChanged && { contentVersion: version }),
        // Nhập lại một đề đã xóa nghĩa là muốn dùng lại, nhưng phải tự xuất bản lại.
        ...(existing?.deletedAt && { deletedAt: null, status: 'draft' }),
      },
      { session },
    );
    await refreshExam(examId, session);
    return { examId, created: !existing, contentChanged };
  });
}

async function syncContent(
  examId: Types.ObjectId,
  file: ExamFile,
  version: number,
  session: ClientSession,
): Promise<boolean> {
  const { groupIds, changed } = await syncGroups(examId, file, session);

  const saved = await Question.find({ examId, deletedAt: null }, null, { session }).lean();
  const unmatched = new Map(saved.map((question) => [question.orderNo, question]));
  const updates: { id: Types.ObjectId; fields: Partial<IQuestion> }[] = [];
  const inserts: Partial<IQuestion>[] = [];
  for (const question of file.questions) {
    const fields = {
      partNo: question.partNo,
      orderNo: question.orderNo,
      groupId: question.group ? groupIds.get(question.group)! : null,
      content: question.content,
      options: toOptions(question.options),
      correctOption: question.answer,
      explanation: question.explanation,
      difficulty: question.difficulty,
    };
    const current = unmatched.get(question.orderNo);
    if (current?.partNo === question.partNo) {
      unmatched.delete(question.orderNo);
      if (differs(current, fields)) updates.push({ id: current._id, fields });
    } else {
      inserts.push({ ...fields, examId, addedInVersion: version });
    }
  }
  const removed = [...unmatched.values()].map((question) => question._id);
  // Xóa trước rồi mới thêm, vì câu mới có thể dùng lại số thứ tự của câu cũ.
  if (removed.length) {
    await Question.updateMany(
      { _id: { $in: removed } },
      { deletedAt: new Date(), deletedInVersion: version },
      { session },
    );
  }
  if (updates.length) {
    await Question.bulkWrite(
      updates.map(({ id, fields }) => ({ updateOne: { filter: { _id: id }, update: { $set: fields } } })),
      { session },
    );
  }
  if (inserts.length) await Question.insertMany(inserts, { session });
  return changed || removed.length + updates.length + inserts.length > 0;
}

async function syncGroups(examId: Types.ObjectId, file: ExamFile, session: ClientSession) {
  const saved = await QuestionGroup.find({ examId }, null, { session }).lean();
  const byKey = new Map(saved.map((group) => [group.importKey, group]));
  const groupIds = new Map<string, Types.ObjectId>();
  let changed = false;
  for (const { key, ...fields } of file.groups) {
    const current = byKey.get(key);
    if (current?.partNo === fields.partNo) {
      groupIds.set(key, current._id);
      if (!differs(current, fields)) continue;
      await QuestionGroup.updateOne({ _id: current._id }, { $set: fields }, { session });
    } else {
      // Đổi Part của nhóm là đổi sang nhóm khác: câu cũ trong lịch sử vẫn cần nhóm cũ.
      if (current) {
        await QuestionGroup.updateOne({ _id: current._id }, { $unset: { importKey: 1 } }, { session });
      }
      const [created] = await QuestionGroup.create([{ ...fields, examId, importKey: key }], { session });
      groupIds.set(key, created!._id);
    }
    changed = true;
  }
  return { groupIds, changed };
}
