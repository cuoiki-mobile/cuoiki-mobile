import { FULL_TEST_STRUCTURE, READING_PARTS } from '../src/config/constants.js';
import type { ExamType } from '../src/models/index.js';

/** Dữ liệu giả để app và test có cái chạy trong lúc chờ nội dung thật. Không dùng cho người học. */

const LABELS = ['A', 'B', 'C', 'D'] as const;
const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

/** Đáp án theo quy luật, nên khi test luôn biết trước câu nào đúng. */
export const fakeAnswer = (orderNo: number, partNo: number | null) =>
  LABELS[orderNo % (partNo === 2 ? 3 : 4)]!;

/** Số câu dùng chung một đoạn văn hoặc audio. */
const GROUP_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 3, 4: 3, 6: 4, 7: 3 };

function fakeQuestion(orderNo: number, partNo: number | null, topic = '') {
  const count = partNo === 2 ? 3 : 4;
  const answer = fakeAnswer(orderNo, partNo);
  const option = (label: string) => `Option ${label} of question ${orderNo}`;
  return {
    orderNo,
    content:
      partNo === 1 || partNo === 2 ? '' : `[FAKE] ${topic}Question ${orderNo}: choose the best answer.`,
    options: {
      A: option('A'),
      B: option('B'),
      C: option('C'),
      ...(count === 4 && { D: option('D') }),
    },
    answer,
    explanation: `[GIẢ] Đáp án đúng là ${answer}.`,
    difficulty: DIFFICULTIES[orderNo % 3]!,
  };
}

export interface FakeMedia {
  audioUrl: string;
  audioBytes: number;
  imageUrl: string;
  imageBytes: number;
}

export function fakeExam(input: {
  code: string;
  title: string;
  year: number;
  type: Exclude<ExamType, 'listening'>;
  setName?: string;
  media?: FakeMedia;
}) {
  const { code, title, year, type, setName = 'Đề giả', media } = input;
  const parts = type === 'full' ? Object.keys(FULL_TEST_STRUCTURE).map(Number) : READING_PARTS;
  const groups: object[] = [];
  const questions = [];
  let orderNo = 0;
  for (const partNo of parts) {
    for (let i = 0; i < FULL_TEST_STRUCTURE[partNo]!; i++) {
      const size = GROUP_SIZE[partNo];
      const group = size ? `p${partNo}-${Math.floor(i / size) + 1}` : null;
      if (group && i % size! === 0) {
        const listening = partNo <= 4;
        groups.push({
          key: group,
          partNo,
          passage: listening ? null : `[FAKE] Passage ${group}. `.repeat(20).trim(),
          ...(listening && media && { audioUrl: media.audioUrl, audioBytes: media.audioBytes }),
          ...(partNo === 1 && media && { imageUrl: media.imageUrl, imageBytes: media.imageBytes }),
          transcript: listening ? `[FAKE] Transcript ${group}.` : null,
        });
      }
      questions.push({ ...fakeQuestion(++orderNo, partNo), partNo, group });
    }
  }
  return {
    kind: 'exam',
    code,
    title,
    setName,
    year,
    type,
    source: 'Dữ liệu giả do script sinh',
    groups,
    questions,
  };
}

const TOPICS = ['Thì hiện tại đơn', 'Câu bị động', 'Mệnh đề quan hệ', 'Câu điều kiện', 'Giới từ'];

/** Năm chủ đề mười câu, thêm một chủ đề chưa có câu hỏi để thử trạng thái rỗng (BS-07.3). */
export const fakeGrammar = () => ({
  kind: 'grammar',
  topics: [...TOPICS, 'Chủ đề chưa có câu hỏi'].map((title, index) => ({
    code: `fake-grammar-${index + 1}`,
    title,
    orderNo: index + 1,
    lessons: [{ code: 'lesson-1', title: `Lý thuyết: ${title}`, content: `[GIẢ] Nội dung bài "${title}".` }],
    questions:
      index < TOPICS.length
        ? Array.from({ length: 10 }, (_, i) => fakeQuestion(i + 1, null, `${title}. `))
        : [],
  })),
});

const fakeTopic = (set: string, name: string, size: number, index: number) => ({
  code: `fake-${set}-${index + 1}`,
  name,
  words: Array.from({ length: size }, (_, i) => ({
    word: `${set}-${index + 1}-word-${i + 1}`,
    ipa: '/feɪk/',
    meaning: `nghĩa giả ${set} ${index + 1}.${i + 1}`,
    example: `[FAKE] Example for word ${i + 1}.`,
  })),
});

export const fakeVocab = () => ({
  kind: 'vocab',
  sets: [
    {
      code: 'fake-600',
      name: '600 từ TOEIC (giả)',
      topics: ['Hợp đồng', 'Tiếp thị', 'Bảo hành'].map((name, i) => fakeTopic('core', name, 20, i)),
    },
    {
      code: 'fake-exam-words',
      name: 'Từ vựng trong đề (giả)',
      topics: ['Văn phòng', 'Du lịch'].map((name, i) => fakeTopic('exam', name, 20, i)),
    },
  ],
});

export const fakeVideos = () => ({
  kind: 'videos',
  videos: [
    {
      code: 'fake-video-1',
      title: 'Video mẫu',
      url: 'https://storage.googleapis.com/exoplayer-test-media-0/BigBuckBunny_320x180.mp4',
      durationSec: 596,
    },
  ],
});
