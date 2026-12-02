/**
 * Tạo kho âm thanh MP3 offline chất lượng HD (3 giọng Anh-Mỹ, Anh-Anh, Anh-Úc)
 * chạy song song 8 luồng cho toàn bộ 450 từ vựng + 450 câu ví dụ của LingoLee.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const root = process.cwd();
const filesToScan = [
  path.join(root, 'src', 'data', 'curriculum.ts'),
  path.join(root, 'src', 'data', 'curriculumExtra.ts'),
];

const VOICES = {
  'en-us': 'en-US-JennyNeural',
  'en-gb': 'en-GB-SoniaNeural',
  'en-au': 'en-AU-NatashaNeural',
};

function slugAudioKey(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function extractEntries() {
  const unique = new Map();
  const rowRe = /\[\s*'([^']+)'\s*,\s*'[^']+'\s*,\s*'[^']+'\s*,\s*'([^']+)'\s*,/g;
  for (const filePath of filesToScan) {
    const content = fs.readFileSync(filePath, 'utf8');
    let m;
    while ((m = rowRe.exec(content)) !== null) {
      const word = m[1].trim();
      const example = m[2].trim();
      unique.set(slugAudioKey(word), word);
      unique.set(slugAudioKey(example), example);
    }
  }
  return Array.from(unique.entries());
}

async function synthesizeOne(voice, text, outFile) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await execFileAsync('edge-tts', ['--voice', voice, '--text', text, '--write-media', outFile], {
        timeout: 25000,
      });
      if (fs.existsSync(outFile) && fs.statSync(outFile).size > 200) return true;
    } catch {
      if (attempt < 3) await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  return false;
}

async function main() {
  const entries = extractEntries();
  const outRoot = path.join(root, 'public', 'audio');
  fs.mkdirSync(outRoot, { recursive: true });

  const jobs = [];
  for (const [accent, voice] of Object.entries(VOICES)) {
    const dir = path.join(outRoot, accent);
    fs.mkdirSync(dir, { recursive: true });
    for (const [slug, text] of entries) {
      const outFile = path.join(dir, `${slug}.mp3`);
      if (!fs.existsSync(outFile)) {
        jobs.push({ accent, voice, text, outFile });
      }
    }
  }

  console.log(`Tong so file MP3 can tao: ${jobs.length} (tu ${entries.length} tu/cau x 3 giong).`);

  const CONCURRENCY = 8;
  let cursor = 0;
  let okCount = 0;
  let failCount = 0;

  async function worker() {
    while (cursor < jobs.length) {
      const idx = cursor++;
      const job = jobs[idx];
      const ok = await synthesizeOne(job.voice, job.text, job.outFile);
      if (ok) okCount++;
      else failCount++;
      if ((okCount + failCount) % 100 === 0 || okCount + failCount === jobs.length) {
        console.log(`Tien do: ${okCount + failCount}/${jobs.length} (thanh cong: ${okCount}, loi: ${failCount})`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  fs.writeFileSync(
    path.join(outRoot, 'manifest.json'),
    JSON.stringify(
      {
        available: okCount > 0 || jobs.length === 0,
        accents: Object.keys(VOICES),
        count: entries.length * Object.keys(VOICES).length,
        generatedAt: new Date().toISOString(),
      },
      null,
      2
    )
  );

  console.log(`HOAN TAT kho am thanh MP3 offline! (${okCount} file moi, ${failCount} loi).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
