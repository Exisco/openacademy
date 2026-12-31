/**
 * Records the English lines of the Kindergarten lessons that have no recording yet, and deletes recordings that no lesson uses:
 * `npm run kindergarten-voice -- <folder>`. docs/MAINTAINING.md says how to fill the folder. It costs nothing and runs offline.
 * Add `--check` to only say what is missing.
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse } from 'yaml';
import { spokenLines, voiceOf } from '../src/kindergarten/format.ts';
import { getPictureBook } from '../src/kindergarten/plan.ts';

const lessons = 'src/content/kindergarten';
const voices = 'public/voice';
const lines = new Map(readdirSync(lessons).flatMap((file) =>
  spokenLines(getPictureBook(file.replace('.yaml', '')).title.en, parse(readFileSync(join(lessons, file), 'utf8'))).map((line) => [voiceOf(line), line])));
// Finder on a Mac may leave a .DS_Store, also in an old folder, which then stays. A half file from a run that stopped counts as unused.
const here = readdirSync(voices, { withFileTypes: true }).filter((file) => file.isFile() && file.name !== '.DS_Store').map((file) => file.name);
const missing = [...lines].filter(([name]) => !here.includes(`${name}.mp3`));
const unused = here.filter((file) => !lines.has(file.replace('.mp3', '')));

if (process.argv.includes('--check')) {
  console.log(`${lines.size} lines, ${missing.length} without a recording, ${unused.length} recordings that no lesson uses`);
  process.exit(missing.length + unused.length ? 1 : 0);
}
for (const file of unused) rmSync(join(voices, file));
if (missing.length) {
  const folder = process.argv[2];
  if (!folder) throw new Error('Say which folder has the voice, for example: npm run kindergarten-voice -- ~/kokoro');
  const list = join(mkdtempSync(join(tmpdir(), 'voice-')), 'lines.json');
  writeFileSync(list, JSON.stringify(missing));
  const { status } = spawnSync('python3', ['scripts/kindergarten-voice.py', folder, list, voices], { stdio: 'inherit' });
  if (status) process.exit(1);
}
console.log(`Recorded ${missing.length} lines and deleted ${unused.length} old ones.`);
