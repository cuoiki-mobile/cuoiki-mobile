import { Schema, model, type Types } from 'mongoose';

export type ExamType = 'full' | 'reading' | 'listening';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Label = 'A' | 'B' | 'C' | 'D';
const ObjectId = Schema.Types.ObjectId;

/** Mã do người soạn đặt trong file JSON. Nhập lại cùng mã thì cập nhật chứ không tạo thêm. */
const importKey = { type: String, default: undefined };
const uniqueImportKey = {
  unique: true,
  partialFilterExpression: { importKey: { $type: 'string' } },
} as const;

export interface IExamSet {
  _id: Types.ObjectId;
  name: string;
  year: number | null;
  description: string;
}
const examSetSchema = new Schema<IExamSet>(
  {
    name: { type: String, required: true, unique: true },
    year: { type: Number, default: null, index: true },
    description: { type: String, default: '' },
  },
  { timestamps: true },
);
export const ExamSet = model('ExamSet', examSetSchema, 'exam_sets');

export interface IExam {
  _id: Types.ObjectId;
  importKey?: string;
  setId: Types.ObjectId | null;
  title: string;
  searchText: string;
  year: number;
  type: ExamType;
  totalQuestions: number;
  durationMin: number;
  coverUrl: string | null;
  parts: { partNo: number; questionCount: number }[];
  contentVersion: number;
  packageBytes: number;
  source: string;
  status: 'draft' | 'published';
  /** Lần xuất bản đầu tiên, không đổi khi đề về nháp rồi xuất bản lại. */
  publishedAt: Date | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
const examSchema = new Schema<IExam>(
  {
    importKey,
    setId: { type: ObjectId, default: null },
    title: { type: String, required: true },
    searchText: { type: String, required: true },
    year: { type: Number, required: true },
    type: { type: String, enum: ['full', 'reading', 'listening'], required: true },
    totalQuestions: { type: Number, default: 0 },
    durationMin: { type: Number, required: true },
    coverUrl: { type: String, default: null },
    parts: { type: [{ _id: false, partNo: Number, questionCount: Number }], default: [] },
    contentVersion: { type: Number, default: 1 },
    packageBytes: { type: Number, default: 0 },
    source: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    publishedAt: { type: Date, default: null },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
examSchema.index({ status: 1, deletedAt: 1, year: -1, title: 1, _id: 1 });
examSchema.index({ importKey: 1 }, uniqueImportKey);
export const Exam = model('Exam', examSchema, 'exams');

export interface IQuestion {
  _id: Types.ObjectId;
  examId: Types.ObjectId | null;
  partNo: number | null;
  topicId: Types.ObjectId | null;
  orderNo: number;
  groupId: Types.ObjectId | null;
  content: string;
  options: { label: Label; text: string }[];
  correctOption: Label;
  explanation: string;
  difficulty: Difficulty;
  /**
   * Câu thuộc các phiên bản đề từ `addedInVersion` đến trước `deletedInVersion`. Nhờ vậy kiểm tra được
   * bài nộp từ đề offline cũ có đủ câu hay không.
   */
  addedInVersion: number;
  deletedInVersion: number | null;
  deletedAt: Date | null;
}
const questionSchema = new Schema<IQuestion>(
  {
    examId: { type: ObjectId, default: null },
    partNo: { type: Number, default: null },
    topicId: { type: ObjectId, default: null },
    orderNo: { type: Number, required: true },
    groupId: { type: ObjectId, default: null, index: true },
    content: { type: String, default: '' },
    options: [{ _id: false, label: String, text: String }],
    correctOption: { type: String, required: true },
    explanation: { type: String, default: '' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    addedInVersion: { type: Number, default: 1 },
    deletedInVersion: { type: Number, default: null },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
// Câu đã xóa mềm vẫn giữ số thứ tự, nên chỉ cấm trùng giữa các câu còn dùng.
questionSchema.index(
  { examId: 1, orderNo: 1 },
  { unique: true, partialFilterExpression: { examId: { $type: 'objectId' }, deletedAt: null } },
);
questionSchema.index({ examId: 1, addedInVersion: 1 });
questionSchema.index({ topicId: 1, difficulty: 1 });
export const Question = model('Question', questionSchema, 'questions');

export interface IQuestionGroup {
  _id: Types.ObjectId;
  importKey?: string;
  examId: Types.ObjectId;
  partNo: number;
  passage: string | null;
  imageUrl: string | null;
  imageBytes: number;
  audioUrl: string | null;
  audioBytes: number;
  transcript: string | null;
}
const questionGroupSchema = new Schema<IQuestionGroup>(
  {
    importKey,
    examId: { type: ObjectId, required: true, index: true },
    partNo: { type: Number, required: true },
    passage: { type: String, default: null },
    imageUrl: { type: String, default: null },
    imageBytes: { type: Number, default: 0 },
    audioUrl: { type: String, default: null },
    audioBytes: { type: Number, default: 0 },
    transcript: { type: String, default: null },
  },
  { timestamps: true },
);
export const QuestionGroup = model('QuestionGroup', questionGroupSchema, 'question_groups');

export interface ILesson {
  _id: Types.ObjectId;
  importKey?: string;
  title: string;
  content: string;
}
export interface IGrammarTopic {
  _id: Types.ObjectId;
  importKey?: string;
  title: string;
  searchText: string;
  orderNo: number;
  lessons: ILesson[];
}
const grammarTopicSchema = new Schema<IGrammarTopic>(
  {
    importKey,
    title: { type: String, required: true },
    searchText: { type: String, required: true },
    orderNo: { type: Number, required: true, index: true },
    lessons: [{ importKey: String, title: String, content: String }],
  },
  { timestamps: true },
);
grammarTopicSchema.index({ importKey: 1 }, uniqueImportKey);
grammarTopicSchema.index({ 'lessons._id': 1 });
export const GrammarTopic = model('GrammarTopic', grammarTopicSchema, 'grammar_topics');

export interface IVocabSet {
  _id: Types.ObjectId;
  importKey?: string;
  name: string;
}
const vocabSetSchema = new Schema<IVocabSet>(
  { importKey, name: { type: String, required: true } },
  { timestamps: true },
);
vocabSetSchema.index({ importKey: 1 }, uniqueImportKey);
export const VocabSet = model('VocabSet', vocabSetSchema, 'vocab_sets');

export interface IVocabTopic {
  _id: Types.ObjectId;
  importKey?: string;
  setId: Types.ObjectId;
  name: string;
  searchText: string;
  wordCount: number;
}
const vocabTopicSchema = new Schema<IVocabTopic>(
  {
    importKey,
    setId: { type: ObjectId, required: true, index: true },
    name: { type: String, required: true },
    searchText: { type: String, required: true },
    wordCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
vocabTopicSchema.index({ importKey: 1 }, uniqueImportKey);
export const VocabTopic = model('VocabTopic', vocabTopicSchema, 'vocab_topics');

export interface IVocabulary {
  _id: Types.ObjectId;
  topicId: Types.ObjectId | null;
  ownerId: Types.ObjectId | null;
  word: string;
  ipa: string;
  meaning: string;
  example: string;
}
const vocabularySchema = new Schema<IVocabulary>(
  {
    topicId: { type: ObjectId, default: null, index: true },
    ownerId: { type: ObjectId, default: null, index: true },
    word: { type: String, required: true },
    ipa: { type: String, default: '' },
    meaning: { type: String, required: true },
    example: { type: String, default: '' },
  },
  { timestamps: true },
);
export const Vocabulary = model('Vocabulary', vocabularySchema, 'vocabularies');

export interface IVideo {
  _id: Types.ObjectId;
  importKey?: string;
  title: string;
  url: string;
  durationSec: number;
}
const videoSchema = new Schema<IVideo>(
  {
    importKey,
    title: { type: String, required: true },
    url: { type: String, required: true },
    durationSec: { type: Number, required: true },
  },
  { timestamps: true },
);
videoSchema.index({ importKey: 1 }, uniqueImportKey);
export const Video = model('Video', videoSchema, 'videos');
