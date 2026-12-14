import { readFile } from 'node:fs/promises';
import { publishExam } from '../src/modules/admin/exam-editor.js';
import { importAny } from '../src/modules/admin/import-study.js';
import { run } from './run.js';

// Cách dùng: npm run import -- [--publish] file1.json file2.json ...
const args = process.argv.slice(2);
const publish = args.includes('--publish');
const files = args.filter((arg) => !arg.startsWith('--'));

await run(async () => {
  if (!files.length) throw new Error('Cách dùng: npm run import -- [--publish] <file.json> ...');
  for (const file of files) {
    console.log(file);
    const { summary, examId } = await importAny(JSON.parse(await readFile(file, 'utf8')));
    console.log(`  ${summary}`);
    if (publish && examId) {
      await publishExam(examId);
      console.log('  đã xuất bản');
    }
  }
});
