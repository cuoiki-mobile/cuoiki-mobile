import { randomUUID } from 'node:crypto';
import { env } from '../src/config/env.js';
import { addDays, vietnamDate } from '../src/lib/date.js';
import {
  Exam,
  Question,
  User,
  userOwnedModels,
  Vocabulary,
  type IQuestion,
  type Label,
} from '../src/models/index.js';
import { addGoal, addStudySessions } from '../src/modules/activity/activity.service.js';
import { submitAttempt } from '../src/modules/attempts/attempts.service.js';
import { newPassword } from '../src/modules/auth/auth.schema.js';
import { hashPassword } from '../src/modules/auth/auth.service.js';
import { submitAnswers } from '../src/modules/practice/practice.service.js';
import { publishedExam } from '../src/modules/practice/progress.js';
import { submitReviews } from '../src/modules/vocab/vocab.service.js';
import { run } from './run.js';

// Tạo lại tài khoản demo có sẵn lịch sử, streak 6 ngày và từ đến hạn hôm nay.
const EMAIL = 'demo@protoeic.test';
const DAYS = 6;

const today = vietnamDate();
/** 10 giờ sáng giờ Việt Nam của ngày cách đây `daysAgo` ngày. */
const morning = (daysAgo: number, minutes = 0) =>
  new Date(Date.parse(`${addDays(today, -daysAgo)}T03:00:00Z`) + minutes * 60_000);

/** Trả lời đúng với tỉ lệ `rate`, rải đều và cho kết quả giống nhau mỗi lần chạy. */
const choose = (question: IQuestion, index: number, rate: number): Label =>
  (index * 37) % 100 < rate
    ? question.correctOption
    : question.options.find((option) => option.label !== question.correctOption)!.label;

await run(async () => {
  const given = process.env.DEMO_PASSWORD ?? (env.NODE_ENV === 'production' ? '' : 'Demo12345');
  const password = newPassword.safeParse(given);
  if (!password.success) throw new Error('Cần biến DEMO_PASSWORD: tối thiểu 8 ký tự, gồm chữ và số.');
  const exam = await Exam.findOne({ ...publishedExam, type: 'full' }).lean();
  if (!exam) throw new Error('Chưa có đề đầy đủ nào được xuất bản. Hãy nhập đề trước.');

  const old = await User.findOneAndDelete({ email: EMAIL }).lean();
  if (old) for (const model of userOwnedModels) await model.deleteMany({ userId: old._id });
  const { _id: userId } = await User.create({
    email: EMAIL,
    passwordHash: await hashPassword(password.data),
    displayName: 'Bạn Demo',
    targetScore: 750,
    targetDate: addDays(today, 60),
  });

  const questions = await Question.find({ examId: exam._id, deletedAt: null }).sort({ orderNo: 1 }).lean();
  for (let daysAgo = DAYS; daysAgo >= 1; daysAgo--) {
    const localDate = addDays(today, -daysAgo);
    const start = (DAYS - daysAgo) * 20;
    await submitAnswers(
      userId,
      questions.slice(start, start + 20).map((question, i) => ({
        questionId: question._id.toString(),
        chosen: choose(question, start + i, 70),
        answeredAt: morning(daysAgo, i).toISOString(),
        localDate,
      })),
    );
    await addStudySessions(userId, [{ id: randomUUID(), localDate, seconds: 900 + daysAgo * 240 }]);
  }

  for (const [index, daysAgo] of [5, 3, 1].entries()) {
    await submitAttempt(randomUUID(), userId, {
      examId: exam._id,
      contentVersion: exam.contentVersion,
      startedAt: morning(daysAgo, 60),
      submittedAt: morning(daysAgo, 175),
      localDate: addDays(today, -daysAgo),
      timeSpentSec: 6900,
      autoSubmitted: false,
      answers: questions.map((question, i) => ({
        questionId: question._id,
        chosen: i % 40 === 39 ? null : choose(question, i, 50 + index * 10),
        flagged: i % 25 === 0,
      })),
    });
  }

  // Ôn hôm qua nên hôm nay đến hạn (mức 1, sau 1 ngày).
  const words = await Vocabulary.find({ ownerId: null }).sort({ _id: 1 }).limit(15).lean();
  await submitReviews(
    userId,
    words.map((word, i) => ({
      vocabId: word._id.toString(),
      known: i % 3 !== 0,
      reviewedAt: morning(1, 200 + i).toISOString(),
      localDate: addDays(today, -1),
    })),
  );
  await addGoal(userId, { date: today, content: 'Làm lại các câu sai Part 5' });
  console.log(`Đã tạo lại tài khoản ${EMAIL}: ${DAYS} ngày streak, 3 lượt thi, ${words.length} từ đến hạn.`);
});
