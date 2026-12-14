import type { ClientSession, Types } from 'mongoose';
import { inTransaction } from '../../lib/db.js';
import { invalid, type FieldIssue } from '../../lib/errors.js';
import { normalizeText } from '../../lib/text.js';
import { z } from '../../lib/zod.js';
import {
  GrammarTopic,
  Question,
  UserVocab,
  Video,
  VocabSet,
  VocabTopic,
  Vocabulary,
} from '../../models/index.js';
import { questionErrors } from '../exams/structure.js';
import {
  code,
  differs,
  duplicates,
  importExam,
  parseFile,
  questionFile,
  toOptions,
  type QuestionFile,
} from './import-exam.js';

const name = z.string().trim().min(1).max(200);

const grammarFile = z.object({
  kind: z.literal('grammar'),
  topics: z.array(
    z.object({
      code,
      title: name,
      orderNo: z.number().int(),
      lessons: z.array(z.object({ code, title: name, content: z.string().min(1) })).default([]),
      questions: z.array(questionFile).default([]),
    }),
  ),
});

const wordFile = z.object({
  word: name,
  meaning: z.string().trim().min(1),
  ipa: z.string().default(''),
  example: z.string().default(''),
});
const vocabFile = z.object({
  kind: z.literal('vocab'),
  sets: z.array(
    z.object({ code, name, topics: z.array(z.object({ code, name, words: z.array(wordFile) })) }),
  ),
});

const videoFile = z.object({
  kind: z.literal('videos'),
  videos: z.array(
    z.object({
      code,
      title: name,
      url: z.url({ protocol: /^https?$/ }),
      durationSec: z.number().int().min(1),
    }),
  ),
});

const upsert = { upsert: true, returnDocument: 'after' } as const;

async function importGrammar(raw: unknown) {
  const { topics } = parseFile(grammarFile, raw);
  const issues: FieldIssue[] = [];
  for (const topic of topics) {
    const errors = [
      ...duplicates(topic.questions.map((question) => question.orderNo)).map((no) => `câu ${no} bị trùng`),
      ...duplicates(topic.lessons.map((lesson) => lesson.code)).map((key) => `bài "${key}" bị trùng`),
      ...topic.questions.flatMap(({ orderNo, content, options, answer }) =>
        questionErrors({
          partNo: null,
          content,
          options: toOptions(options),
          correctOption: answer,
        }).map((message) => `câu ${orderNo} ${message}`),
      ),
    ];
    issues.push(...errors.map((message) => ({ path: topic.code, message: `${topic.title}: ${message}` })));
  }
  if (issues.length) throw invalid(...issues);

  for (const file of topics) {
    await inTransaction(async (session) => {
      const saved = await GrammarTopic.findOne({ importKey: file.code }, null, { session }).lean();
      const lessonIds = new Map(saved?.lessons.map((lesson) => [lesson.importKey, lesson._id]));
      const lessons = file.lessons.map(({ code, title, content }) => {
        const _id = lessonIds.get(code); // giữ id để không mất dấu "đã học"
        return { ...(_id && { _id }), importKey: code, title, content };
      });
      const { title, orderNo } = file;
      const topic = await GrammarTopic.findOneAndUpdate(
        { importKey: file.code },
        { $set: { title, searchText: normalizeText(title), orderNo, lessons } },
        { ...upsert, session },
      ).lean();
      await syncQuestions(topic._id, file.questions, session);
    });
  }
  return `${topics.length} chủ đề ngữ pháp`;
}

async function syncQuestions(topicId: Types.ObjectId, questions: QuestionFile[], session: ClientSession) {
  const saved = await Question.find({ topicId, deletedAt: null }, null, { session }).lean();
  const unmatched = new Map(saved.map((question) => [question.orderNo, question]));
  for (const { answer, options, ...rest } of questions) {
    const fields = { ...rest, options: toOptions(options), correctOption: answer };
    const current = unmatched.get(rest.orderNo);
    unmatched.delete(rest.orderNo);
    if (!current) {
      await Question.create([{ ...fields, topicId }], { session });
    } else if (differs(current, fields)) {
      await Question.updateOne({ _id: current._id }, { $set: fields }, { session });
    }
  }
  const removed = [...unmatched.values()].map((question) => question._id);
  await Question.updateMany({ _id: { $in: removed } }, { deletedAt: new Date() }, { session });
}

async function importVocab(raw: unknown) {
  const { sets } = parseFile(vocabFile, raw);
  const issues = sets
    .flatMap((set) => set.topics)
    .flatMap((topic) =>
      duplicates(topic.words.map((word) => word.word.toLowerCase())).map((word) => ({
        path: topic.code,
        message: `${topic.name}: từ "${word}" bị trùng`,
      })),
    );
  if (issues.length) throw invalid(...issues);

  for (const file of sets) {
    await inTransaction(async (session) => {
      const set = await VocabSet.findOneAndUpdate(
        { importKey: file.code },
        { $set: { name: file.name } },
        { ...upsert, session },
      ).lean();
      for (const { code, name, words } of file.topics) {
        const topic = await VocabTopic.findOneAndUpdate(
          { importKey: code },
          { $set: { setId: set._id, name, searchText: normalizeText(name), wordCount: words.length } },
          { ...upsert, session },
        ).lean();
        await syncWords(topic._id, words, session);
      }
    });
  }
  const wordCount = sets.flatMap((set) => set.topics).reduce((sum, topic) => sum + topic.words.length, 0);
  return `${sets.length} bộ, ${wordCount} từ`;
}

async function syncWords(
  topicId: Types.ObjectId,
  words: z.output<typeof wordFile>[],
  session: ClientSession,
) {
  const saved = await Vocabulary.find({ topicId }, null, { session }).lean();
  const unmatched = new Map(saved.map((word) => [word.word.toLowerCase(), word]));
  const inserts = [];
  for (const fields of words) {
    const key = fields.word.toLowerCase();
    const current = unmatched.get(key);
    unmatched.delete(key);
    if (!current) {
      inserts.push({ ...fields, topicId });
    } else if (differs(current, fields)) {
      await Vocabulary.updateOne({ _id: current._id }, { $set: fields }, { session });
    }
  }
  if (inserts.length) await Vocabulary.insertMany(inserts, { session });
  // Xóa từ thì xóa cả trạng thái ôn, nếu không số từ đến hạn sẽ đếm thừa.
  const removed = [...unmatched.values()].map((word) => word._id);
  if (removed.length) {
    await Vocabulary.deleteMany({ _id: { $in: removed } }, { session });
    await UserVocab.deleteMany({ vocabId: { $in: removed } }, { session });
  }
}

async function importVideos(raw: unknown) {
  const { videos } = parseFile(videoFile, raw);
  for (const { code, ...fields } of videos) {
    await Video.updateOne({ importKey: code }, { $set: fields }, { upsert: true });
  }
  return `${videos.length} video`;
}

const kinds = z.looseObject({ kind: z.enum(['exam', 'grammar', 'vocab', 'videos']).default('exam') });

/** Nhập một file JSON bất kỳ, nhận loại theo trường `kind`. Trả về mô tả ngắn để in ra. */
export async function importAny(raw: unknown): Promise<{ summary: string; examId?: Types.ObjectId }> {
  const { kind } = parseFile(kinds, raw);
  if (kind === 'grammar') return { summary: await importGrammar(raw) };
  if (kind === 'vocab') return { summary: await importVocab(raw) };
  if (kind === 'videos') return { summary: await importVideos(raw) };
  const { examId, created, contentChanged } = await importExam(raw);
  const action = created ? 'tạo mới' : contentChanged ? 'cập nhật' : 'không có gì thay đổi';
  return { summary: `đề ${examId.toString()}: ${action}`, examId };
}
