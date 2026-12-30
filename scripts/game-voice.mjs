/**
 * Records the lines of the games that have no recording yet, and deletes the recordings that no game uses:
 * `npm run game-voice -- <folder>`. docs/MAINTAINING.md says how to fill the folder. It costs nothing and runs offline.
 * Add `--check` to only say what is missing.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse } from 'yaml';
import { deliveryOf, gameSchema, spokenLines, voiceFile } from '../src/games/format.ts';
import { delivery as settings, gameVoice, voiceModel } from '../src/games/voice.ts';

const games = 'src/content/games';
const voices = 'public/voice/games';
const lines = new Map(readdirSync(games).flatMap((name) => {
  const game = gameSchema.parse(parse(readFileSync(join(games, name), 'utf8')));
  const delivery = deliveryOf(game);
  return spokenLines(game).map((line) => [voiceFile(line, delivery), { line, speed: settings[delivery].speed }]);
}));
mkdirSync(voices, { recursive: true });
const missing = [...lines].filter(([file]) => !existsSync(join(voices, file)));
const unused = readdirSync(voices).filter((file) => !file.startsWith('.') && !lines.has(file));

if (process.argv.includes('--check')) {
  console.log(`${lines.size} lines, ${missing.length} without a recording, ${unused.length} recordings that no game uses`);
  process.exit(missing.length + unused.length ? 1 : 0);
}
if (missing.length) {
  const folder = process.argv[2];
  if (!folder) throw new Error('Say which folder has the voice, for example: npm run game-voice -- ~/kokoro');
  const list = join(mkdtempSync(join(tmpdir(), 'voice-')), 'lines.json');
  writeFileSync(list, JSON.stringify(missing.map(([file, { line, speed }]) => [file.replace('.mp3', ''), line, speed])));
  const { status, error } = spawnSync('python3', ['scripts/kindergarten-voice.py', folder, list, voices, voiceModel, gameVoice], { stdio: 'inherit' });
  if (error) throw new Error(`Install python3 first: ${error.message}`);
  if (status !== 0) process.exit(1);
}
// Only now, because recording can fail. A half file from a run that stopped may be gone already.
for (const file of unused) rmSync(join(voices, file), { force: true });
console.log(`Recorded ${missing.length} lines and deleted ${unused.length} old ones.`);
