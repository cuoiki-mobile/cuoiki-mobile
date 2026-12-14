import type { ClientSession, Types } from 'mongoose';
import { DEFAULT_DURATION_MIN } from '../../config/constants.js';
import { inTransaction } from '../../lib/db.js';
import { AppError, invalid } from '../../lib/errors.js';
import { normalizeText } from '../../lib/text.js';
import {
  Exam,
  ExamSet,
  Notification,
  Question,
  QuestionGroup,
  User,
  type ExamType,
  type IExam,
  type IQuestion,
  type IQuestionGroup,
} from '../../models/index.js';
import { packageContent } from '../exams/exams.service.js';
import { needsGroup, partsOf, questionErrors, structureErrors } from '../exams/structure.js';

export interface ExamFields {
  title: string;
  setName: string | null;
  year: number;
  type: ExamType;
  durationMin: number;
  coverUrl: string | null;
  source: string;
}

/** Đổi dữ liệu nhập thành trường lưu DB. Bộ đề chưa có thì tạo theo tên. */
export async function toExamDoc({ setName, ...fields }: Partial<ExamFields>, session: ClientSession) {
  const doc: Partial<IExam> = { ...fields };
  if (fields.title !== undefined) doc.searchText = normalizeText(fields.title);
  if (setName === null) doc.setId = null;
  if (setName) {
    const set = await ExamSet.findOneAndUpdate(
      { name: setName },
      { $setOnInsert: { name: setName, year: fields.year ?? null } },
      { upsert: true, returnDocument: 'after', session },
    ).lean();
    doc.setId = set._id;
  }
  return doc;
}

/** Tính lại số câu từng Part và dung lượng gói. Đề đang xuất bản mà không còn đủ câu thì về nháp. */
export async function refreshExam(examId: Types.ObjectId, session: ClientSession) {
  const exam = await Exam.findById(examId, null, { session }).lean();
  const questions = await Question.find({ examId, deletedAt: null }, null, { session }).lean();
  const groups = await QuestionGroup.find({ examId }, null, { session }).lean();
  const counts = new Map<number, number>();
  for (const { partNo } of questions) counts.set(partNo!, (counts.get(partNo!) ?? 0) + 1);
  const parts = [...counts]
    .map(([partNo, questionCount]) => ({ partNo, questionCount }))
    .sort((a, b) => a.partNo - b.partNo);
  const totals = { type: exam!.type, parts, totalQuestions: questions.length };
  const content = packageContent(groups, questions);
  const mediaBytes = content.files.reduce((sum, file) => sum + file.bytes, 0);
  await Exam.updateOne(
    { _id: examId },
    {
      ...totals,
      packageBytes: Buffer.byteLength(JSON.stringify(content)) + mediaBytes,
      ...(structureErrors(totals).length && { status: 'draft' }),
    },
    { session },
  );
}

/** Mọi thay đổi câu hỏi, nhóm câu đi qua đây để luôn tăng `contentVersion` và tính lại số liệu. */
function editContent<T>(
  examId: Types.ObjectId,
  work: (exam: IExam, session: ClientSession) => Promise<T>,
): Promise<T> {
  return inTransaction(async (session) => {
    const exam = await Exam.findOneAndUpdate(
      { _id: examId, deletedAt: null },
      { $inc: { contentVersion: 1 } },
      { session, returnDocument: 'after' },
    ).lean();
    if (!exam) throw new AppError('NOT_FOUND');
    const result = await work(exam, session);
    await refreshExam(examId, session);
    return result;
  });
}

export function createExam(input: Omit<ExamFields, 'durationMin'> & { durationMin?: number }) {
  const durationMin = input.durationMin ?? DEFAULT_DURATION_MIN[input.type];
  return inTransaction(async (session) => {
    const [exam] = await Exam.create([await toExamDoc({ ...input, durationMin }, session)], { session });
    return exam!._id;
  });
}

export async function updateExam(examId: Types.ObjectId, input: Partial<ExamFields>) {
  await inTransaction(async (session) => {
    const exam = await Exam.findOne({ _id: examId, deletedAt: null }, null, { session }).lean();
    if (!exam) throw new AppError('NOT_FOUND');
    if (exam.status === 'published' && input.type && input.type !== exam.type) {
      throw invalid({ path: 'type', message: 'Không đổi được loại của đề đang xuất bản' });
    }
    await Exam.updateOne({ _id: examId }, { $set: await toExamDoc(input, session) }, { session });
  });
}

export async function deleteExam(examId: Types.ObjectId) {
  const { matchedCount } = await Exam.updateOne({ _id: examId, deletedAt: null }, { deletedAt: new Date() });
  if (!matchedCount) throw new AppError('NOT_FOUND');
}

export async function publishExam(examId: Types.ObjectId) {
  await inTransaction(async (session) => {
    const exam = await Exam.findOne({ _id: examId, deletedAt: null }, null, { session }).lean();
    if (!exam) throw new AppError('NOT_FOUND');
    const errors = structureErrors(exam);
    if (errors.length) throw new AppError('EXAM_INCOMPLETE', { errors });
    await Exam.updateOne(
      { _id: examId },
      { status: 'published', publishedAt: exam.publishedAt ?? new Date() },
      { session },
    );
    if (exam.publishedAt === null) await notifyNewExam(exam, session);
  });
}

async function notifyNewExam(exam: IExam, session: ClientSession) {
  const users = await User.find(
    { role: 'user', status: 'active', 'settings.newExamNotify': true },
    { _id: 1 },
    { session },
  ).lean();
  await Notification.insertMany(
    users.map((user) => ({
      userId: user._id,
      title: 'Có đề mới',
      body: exam.title,
      link: `/exams/${exam._id.toString()}`,
    })),
    { session },
  );
}

/** Những chỗ người soạn có thể quên. Không chặn xuất bản vì kế hoạch chỉ yêu cầu đủ câu. */
export function mediaWarnings(groups: IQuestionGroup[], questions: IQuestion[]): string[] {
  const groupOf = new Map(groups.map((group) => [group._id.toString(), group]));
  return questions.flatMap(({ partNo, orderNo, groupId }) => {
    if (partNo === null || !needsGroup(partNo)) return [];
    const group = groupOf.get(groupId?.toString() ?? '');
    const missing = [
      partNo <= 4 && !group?.audioUrl && 'audio',
      partNo === 1 && !group?.imageUrl && 'ảnh',
      partNo >= 6 && !group?.passage && !group?.imageUrl && 'đoạn văn',
    ].filter(Boolean);
    return missing.length ? [`Câu ${orderNo} (Part ${partNo}) thiếu ${missing.join(', ')}`] : [];
  });
}

type GroupFields = Omit<IQuestionGroup, '_id' | 'importKey' | 'examId'>;
type QuestionFields = Pick<
  IQuestion,
  'partNo' | 'orderNo' | 'groupId' | 'content' | 'options' | 'correctOption' | 'explanation' | 'difficulty'
>;

function checkPart(exam: IExam, partNo: number) {
  const allowed = partsOf(exam.type);
  if (!allowed.includes(partNo)) {
    throw invalid({ path: 'partNo', message: `Đề loại này chỉ có Part ${allowed.join(', ')}` });
  }
}

export const addGroup = (examId: Types.ObjectId, fields: GroupFields) =>
  editContent(examId, async (exam, session) => {
    checkPart(exam, fields.partNo);
    if (!needsGroup(fields.partNo)) throw invalid({ path: 'partNo', message: 'Part 5 không dùng nhóm câu' });
    const [group] = await QuestionGroup.create([{ ...fields, examId }], { session });
    return group!.toObject();
  });

async function examOfGroup(groupId: Types.ObjectId) {
  const group = await QuestionGroup.findById(groupId, { examId: 1 }).lean();
  if (!group) throw new AppError('NOT_FOUND');
  return group.examId;
}

export async function updateGroup(groupId: Types.ObjectId, fields: Partial<Omit<GroupFields, 'partNo'>>) {
  return editContent(await examOfGroup(groupId), async (_exam, session) => {
    const group = await QuestionGroup.findByIdAndUpdate(
      groupId,
      { $set: fields },
      { session, returnDocument: 'after' },
    ).lean();
    if (!group) throw new AppError('NOT_FOUND');
    return group;
  });
}

export async function deleteGroup(groupId: Types.ObjectId) {
  await editContent(await examOfGroup(groupId), async (_exam, session) => {
    // Tính cả câu đã xóa mềm: lịch sử thi vẫn đọc đoạn văn, audio của nhóm này.
    if (await Question.exists({ groupId }).session(session)) {
      throw invalid({ path: 'id', message: 'Nhóm đã có câu hỏi nên không xóa được' });
    }
    await QuestionGroup.deleteOne({ _id: groupId }, { session });
  });
}

async function checkQuestion(exam: IExam, question: QuestionFields, session: ClientSession) {
  const errors = questionErrors(question);
  if (errors.length) throw invalid(...errors.map((message) => ({ path: 'question', message })));
  const { partNo, groupId } = question;
  if (!needsGroup(partNo)) {
    if (groupId) throw invalid({ path: 'groupId', message: 'Part 5 không dùng nhóm câu' });
    return;
  }
  const group =
    groupId && (await QuestionGroup.findOne({ _id: groupId, examId: exam._id }, null, { session }).lean());
  if (!group || group.partNo !== partNo) {
    throw invalid({ path: 'groupId', message: `Cần một nhóm thuộc Part ${partNo} của đề` });
  }
}

async function checkOrderNo(examId: Types.ObjectId, orderNo: number, session: ClientSession) {
  if (await Question.exists({ examId, orderNo, deletedAt: null }).session(session)) {
    throw invalid({ path: 'orderNo', message: `Đề đã có câu số ${orderNo}` });
  }
}

export const addQuestion = (examId: Types.ObjectId, fields: QuestionFields & { partNo: number }) =>
  editContent(examId, async (exam, session) => {
    if (exam.status === 'published') {
      throw invalid({ path: 'id', message: 'Đề đang xuất bản đã đủ câu, hãy xóa câu cũ trước khi thêm' });
    }
    checkPart(exam, fields.partNo);
    await checkQuestion(exam, fields, session);
    await checkOrderNo(examId, fields.orderNo, session);
    const [question] = await Question.create([{ ...fields, examId, addedInVersion: exam.contentVersion }], {
      session,
    });
    return question!.toObject();
  });

async function examOfQuestion(questionId: Types.ObjectId) {
  const question = await Question.findOne({ _id: questionId, deletedAt: null }, { examId: 1 }).lean();
  if (!question?.examId) throw new AppError('NOT_FOUND');
  return question.examId;
}

export async function updateQuestion(
  questionId: Types.ObjectId,
  fields: Partial<Omit<QuestionFields, 'partNo'>>,
) {
  return editContent(await examOfQuestion(questionId), async (exam, session) => {
    const current = await Question.findOne({ _id: questionId, deletedAt: null }, null, { session }).lean();
    if (!current) throw new AppError('NOT_FOUND');
    await checkQuestion(exam, { ...current, ...fields }, session);
    if (fields.orderNo !== undefined && fields.orderNo !== current.orderNo) {
      await checkOrderNo(exam._id, fields.orderNo, session);
    }
    const updated = await Question.findByIdAndUpdate(
      questionId,
      { $set: fields },
      { session, returnDocument: 'after' },
    ).lean();
    return updated!;
  });
}

export async function deleteQuestion(questionId: Types.ObjectId) {
  await editContent(await examOfQuestion(questionId), async (exam, session) => {
    const { matchedCount } = await Question.updateOne(
      { _id: questionId, deletedAt: null },
      { deletedAt: new Date(), deletedInVersion: exam.contentVersion },
      { session },
    );
    if (!matchedCount) throw new AppError('NOT_FOUND');
  });
}
