import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../src/config/env.js';
import { publishExam } from '../src/modules/admin/exam-editor.js';
import { importAny } from '../src/modules/admin/import-study.js';
import { UPLOAD_DIR } from '../src/modules/admin/media.js';
import { fakeExam, fakeGrammar, fakeVideos, fakeVocab, type FakeMedia } from './fake-data.js';
import { run } from './run.js';

const RATE = 8000;
const SECONDS = 20;

/** Tiếng "bíp" mỗi giây, đủ để thử phát, tua và đổi tốc độ. */
function beepWav(): Buffer {
  const samples = RATE * SECONDS;
  const wav = Buffer.alloc(44 + samples, 128);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + samples, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(1, 22); // mono
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(samples, 40);
  for (let i = 0; i < samples; i++) {
    if (i % RATE < RATE / 5) wav[44 + i] = 128 + Math.round(60 * Math.sin((2 * Math.PI * 440 * i) / RATE));
  }
  return wav;
}

const image = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

async function writeFakeMedia(): Promise<FakeMedia> {
  const audio = beepWav();
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, 'fake-audio.wav'), audio);
  await writeFile(path.join(UPLOAD_DIR, 'fake-image.png'), image);
  const base = `${env.PUBLIC_URL ?? `http://localhost:${env.PORT}`}/uploads`;
  return {
    audioUrl: `${base}/fake-audio.wav`,
    audioBytes: audio.length,
    imageUrl: `${base}/fake-image.png`,
    imageBytes: image.length,
  };
}

await run(async () => {
  if (env.NODE_ENV === 'production') throw new Error('Không nhập dữ liệu giả lên server production.');
  const media = await writeFakeMedia();
  const exams = [
    fakeExam({ code: 'fake-full-2025', title: 'Đề giả đầy đủ 2025', year: 2025, type: 'full', media }),
    fakeExam({ code: 'fake-reading-2024-1', title: 'Đề giả Đọc 2024 số 1', year: 2024, type: 'reading' }),
    fakeExam({ code: 'fake-reading-2024-2', title: 'Đề giả Đọc 2024 số 2', year: 2024, type: 'reading' }),
  ];
  for (const file of [...exams, fakeGrammar(), fakeVocab(), fakeVideos()]) {
    const { summary, examId } = await importAny(file);
    if (examId) await publishExam(examId);
    console.log(summary);
  }
});
