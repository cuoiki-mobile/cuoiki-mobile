import {
  FULL_TEST_STRUCTURE,
  LISTENING_PARTS,
  READING_PARTS,
  SECTION_QUESTIONS,
} from '../../config/constants.js';
import type { ExamType, IExam, IQuestion, Label } from '../../models/index.js';

export const partsOf = (type: ExamType) =>
  ({
    full: [...LISTENING_PARTS, ...READING_PARTS],
    listening: LISTENING_PARTS,
    reading: READING_PARTS,
  })[type];

/** Part 5 và câu ngữ pháp đứng riêng, các Part khác luôn thuộc một nhóm. */
export const needsGroup = (partNo: number | null) => partNo !== null && partNo !== 5;

/** Part 1-2 chỉ nghe, Part 6 điền vào chỗ trống trong đoạn văn, nên có thể không có lời câu hỏi. */
const contentOptional = (partNo: number | null) => partNo === 1 || partNo === 2 || partNo === 6;
const textOptional = (partNo: number | null) => partNo === 1 || partNo === 2;

type QuestionInput = Pick<IQuestion, 'partNo' | 'content' | 'options' | 'correctOption'>;

/** BR-01 và các quy tắc của một câu hỏi. Trả về danh sách lỗi, rỗng nếu hợp lệ. */
export function questionErrors({ partNo, content, options, correctOption }: QuestionInput): string[] {
  const errors: string[] = [];
  const expected: Label[] = partNo === 2 ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'];
  const labels = options.map((option) => option.label);
  if (labels.join() !== expected.join()) {
    errors.push(`cần đúng ${expected.length} phương án ${expected.join(', ')}`);
  } else if (!textOptional(partNo) && options.some((option) => !option.text.trim())) {
    errors.push('có phương án để trống');
  }
  if (!expected.includes(correctOption)) errors.push(`đáp án phải là một trong ${expected.join(', ')}`);
  if (!contentOptional(partNo) && !content.trim()) errors.push('thiếu nội dung câu hỏi');
  return errors;
}

/** Điều kiện xuất bản: đề đầy đủ đúng BR-18, đề một phần đủ 100 câu. */
export function structureErrors(exam: Pick<IExam, 'type' | 'parts' | 'totalQuestions'>): string[] {
  const allowed = partsOf(exam.type);
  const errors = exam.parts
    .filter((part) => !allowed.includes(part.partNo))
    .map((part) => `Part ${part.partNo} không thuộc loại đề này`);
  if (exam.type === 'full') {
    for (const partNo of allowed) {
      const count = exam.parts.find((part) => part.partNo === partNo)?.questionCount ?? 0;
      const expected = FULL_TEST_STRUCTURE[partNo]!;
      if (count !== expected) errors.push(`Part ${partNo} cần ${expected} câu, đang có ${count}`);
    }
  } else if (exam.totalQuestions !== SECTION_QUESTIONS) {
    errors.push(`Đề cần ${SECTION_QUESTIONS} câu, đang có ${exam.totalQuestions}`);
  }
  return errors;
}
