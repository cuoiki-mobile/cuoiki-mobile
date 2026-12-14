import { LISTENING_PARTS, READING_PARTS, SECTION_QUESTIONS } from '../../config/constants.js';
import scoreTable from '../../config/score-table.json' with { type: 'json' };
import type { AttemptAnswer, AttemptSummary } from '../../models/index.js';

type Graded = Pick<AttemptAnswer, 'partNo' | 'chosen' | 'isCorrect'>;

/** FR-09. Câu bỏ trống đếm riêng, không tính là sai. */
export function summarize(answers: Graded[]): AttemptSummary {
  const parts = new Map<number, { partNo: number; correct: number; total: number }>();
  const summary = { correct: 0, wrong: 0, blank: 0 };
  for (const { partNo, chosen, isCorrect } of answers) {
    const part = parts.get(partNo) ?? { partNo, correct: 0, total: 0 };
    part.total += 1;
    if (isCorrect) part.correct += 1;
    parts.set(partNo, part);
    summary[chosen === null ? 'blank' : isCorrect ? 'correct' : 'wrong'] += 1;
  }
  return { ...summary, byPart: [...parts.values()].sort((a, b) => a.partNo - b.partNo) };
}

function sectionScore(byPart: AttemptSummary['byPart'], parts: number[], table: number[]): number | null {
  const section = byPart.filter((part) => parts.includes(part.partNo));
  if (!section.length) return null;
  const correct = section.reduce((sum, part) => sum + part.correct, 0);
  return table[Math.min(correct, SECTION_QUESTIONS)]!;
}

/** BR-02: đề chỉ có một phần thì không có tổng điểm. */
export function toScores({ byPart }: Pick<AttemptSummary, 'byPart'>) {
  const scoreListening = sectionScore(byPart, LISTENING_PARTS, scoreTable.listening);
  const scoreReading = sectionScore(byPart, READING_PARTS, scoreTable.reading);
  return {
    scoreListening,
    scoreReading,
    scoreTotal: scoreListening !== null && scoreReading !== null ? scoreListening + scoreReading : null,
  };
}
