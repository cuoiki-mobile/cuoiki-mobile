import { Types } from 'mongoose';
import { vietnamDate } from '../src/lib/date.js';
import { Attempt, Exam, PracticeAnswer, Question, UserVocab } from '../src/models/index.js';
import { publishedExam } from '../src/modules/practice/progress.js';
import { run } from './run.js';

interface Stage {
  stage?: string;
  indexName?: string;
  inputStage?: Stage;
  inputStages?: Stage[];
}

const stagesOf = (stage: Stage | undefined): Stage[] =>
  stage ? [stage, ...[stage.inputStage, ...(stage.inputStages ?? [])].flatMap(stagesOf)] : [];

// In ra index mà các truy vấn chính đang dùng. Có COLLSCAN là thiếu index.
await run(async () => {
  // Dùng người thật sự có dữ liệu, nếu không MongoDB chọn index tùy ý. Chạy seed:demo trước.
  const userId = (await Attempt.findOne().lean())?.userId ?? new Types.ObjectId();
  const topicId = (await Question.findOne({ topicId: { $ne: null } }).lean())?.topicId;
  const examId = (await Exam.findOne(publishedExam).lean())?._id ?? new Types.ObjectId();
  const queries = {
    'Danh sách đề': Exam.find({ ...publishedExam, year: 2024 }).sort({ year: -1, title: 1, _id: 1 }),
    'Câu hỏi của đề': Question.find({ examId, deletedAt: null }).sort({ orderNo: 1 }),
    'Chấm bài (gồm câu đã xóa)': Question.find({ examId }),
    'Câu hỏi của chủ đề': Question.find({ topicId, deletedAt: null }),
    'Tiến độ theo đề': PracticeAnswer.find({ userId, examId, chosen: { $ne: null } }),
    'Câu sai': PracticeAnswer.find({ userId, isCorrect: false }),
    'Lịch sử thi': Attempt.find({ userId }).sort({ submittedAt: -1, _id: 1 }),
    'Lịch sử theo đề': Attempt.find({ userId, examId }).sort({ submittedAt: -1, _id: 1 }),
    'Từ đến hạn': UserVocab.find({ userId, nextReview: { $ne: null, $lte: vietnamDate() } }),
  };
  for (const [name, query] of Object.entries(queries)) {
    const plan = (await query.lean().explain('queryPlanner')) as unknown as {
      queryPlanner: { winningPlan: Stage };
    };
    const stages = stagesOf(plan.queryPlanner.winningPlan);
    const scans = stages.filter((stage) => stage.stage === 'COLLSCAN');
    const indexes = stages.flatMap((stage) => stage.indexName ?? []);
    if (scans.length) process.exitCode = 1;
    console.log(`${scans.length ? 'COLLSCAN' : 'OK      '} ${name}: ${indexes.join(', ')}`);
  }
});
