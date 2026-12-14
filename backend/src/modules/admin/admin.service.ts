import type { QueryFilter, Types } from 'mongoose';
import { toExam, toGroup, toQuestion } from '../../lib/dto.js';
import { AppError, invalid } from '../../lib/errors.js';
import { escapeRegex, searchFilter } from '../../lib/text.js';
import { skipOf, type PageQuery } from '../../lib/zod.js';
import {
  Exam,
  Question,
  QuestionGroup,
  User,
  type ExamType,
  type IExam,
  type IQuestionGroup,
  type IUser,
} from '../../models/index.js';
import { setNamesOf } from '../exams/exams.service.js';
import { structureErrors } from '../exams/structure.js';
import { mediaWarnings } from './exam-editor.js';

const toAdminExam = (exam: IExam, setNames: Map<string, string>) => ({
  ...toExam(exam, setNames),
  status: exam.status,
  publishedAt: exam.publishedAt,
  updatedAt: exam.updatedAt,
});

export const toAdminGroup = (group: IQuestionGroup) => ({
  ...toGroup(group),
  imageBytes: group.imageBytes,
  audioBytes: group.audioBytes,
});

export async function listExams(
  query: PageQuery & { q?: string; status?: IExam['status']; type?: ExamType; year?: number },
) {
  const filter: QueryFilter<IExam> = {
    deletedAt: null,
    ...(query.status && { status: query.status }),
    ...(query.type && { type: query.type }),
    ...(query.year && { year: query.year }),
    ...searchFilter(query.q),
  };
  const [exams, total] = await Promise.all([
    Exam.find(filter).sort({ updatedAt: -1, _id: 1 }).skip(skipOf(query)).limit(query.limit).lean(),
    Exam.countDocuments(filter),
  ]);
  const setNames = await setNamesOf(exams);
  return {
    items: exams.map((exam) => toAdminExam(exam, setNames)),
    total,
    page: query.page,
    limit: query.limit,
  };
}

export async function examDetail(id: Types.ObjectId) {
  const exam = await Exam.findOne({ _id: id, deletedAt: null }).lean();
  if (!exam) throw new AppError('NOT_FOUND');
  const [setNames, groups, questions] = await Promise.all([
    setNamesOf([exam]),
    QuestionGroup.find({ examId: id }).sort({ partNo: 1, _id: 1 }).lean(),
    Question.find({ examId: id, deletedAt: null }).sort({ orderNo: 1 }).lean(),
  ]);
  return {
    ...toAdminExam(exam, setNames),
    errors: structureErrors(exam),
    warnings: mediaWarnings(groups, questions),
    groups: groups.map(toAdminGroup),
    questions: questions.map(toQuestion),
  };
}

const toUserRow = (user: IUser) => ({
  id: user._id,
  email: user.email,
  displayName: user.displayName,
  role: user.role,
  status: user.status,
  totalXp: user.totalXp,
  createdAt: user.createdAt,
});

export async function listUsers(query: PageQuery & { q?: string }) {
  const pattern = query.q && new RegExp(escapeRegex(query.q), 'i');
  const filter: QueryFilter<IUser> = pattern ? { $or: [{ email: pattern }, { displayName: pattern }] } : {};
  const [users, total] = await Promise.all([
    User.find(filter).sort({ _id: -1 }).skip(skipOf(query)).limit(query.limit).lean(),
    User.countDocuments(filter),
  ]);
  return { items: users.map(toUserRow), total, page: query.page, limit: query.limit };
}

export async function setUserStatus(adminId: Types.ObjectId, id: Types.ObjectId, status: IUser['status']) {
  if (adminId.equals(id)) throw invalid({ path: 'id', message: 'Không tự khóa tài khoản của mình được' });
  const user = await User.findByIdAndUpdate(id, { status }, { returnDocument: 'after' }).lean();
  if (!user) throw new AppError('NOT_FOUND');
  return toUserRow(user);
}
