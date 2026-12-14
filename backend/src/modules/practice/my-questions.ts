import type { Types } from 'mongoose';
import { toGroup, toQuestion } from '../../lib/dto.js';
import { Bookmark, PracticeAnswer, QuestionGroup, type IQuestion } from '../../models/index.js';

/** Gắn câu trả lời gần nhất và dấu đánh dấu của người dùng vào danh sách câu. */
export async function withMyState(userId: Types.ObjectId, questions: IQuestion[]) {
  const filter = { userId, questionId: { $in: questions.map((question) => question._id) } };
  const [answers, bookmarks] = await Promise.all([
    PracticeAnswer.find({ ...filter, chosen: { $ne: null } }).lean(),
    Bookmark.find(filter, { questionId: 1 }).lean(),
  ]);
  const answerOf = new Map(answers.map((answer) => [answer.questionId.toString(), answer]));
  const bookmarked = new Set(bookmarks.map((bookmark) => bookmark.questionId.toString()));
  return questions.map((question) => {
    const id = question._id.toString();
    const answer = answerOf.get(id);
    return {
      ...toQuestion(question),
      isBookmarked: bookmarked.has(id),
      myAnswer: answer
        ? { chosen: answer.chosen, isCorrect: answer.isCorrect, answeredAt: answer.answeredAt }
        : null,
    };
  });
}

/** Đoạn văn, ảnh, audio của các câu, mỗi nhóm một lần. */
export async function groupsOf(questions: Pick<IQuestion, 'groupId'>[]) {
  const ids = new Set(questions.flatMap((question) => question.groupId?.toString() ?? []));
  const groups = await QuestionGroup.find({ _id: { $in: [...ids] } })
    .sort({ partNo: 1, _id: 1 })
    .lean();
  return groups.map(toGroup);
}
