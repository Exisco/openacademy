/**
 * Records the lines of the games that the free voice hasn't said yet, and deletes its recordings that no game uses:
 * `npm run game-voice -- <folder>`. docs/MAINTAINING.md says how to fill the folder. It costs nothing and runs offline.
 * It never touches the recordings of another voice. Add `--check` to only say what each voice is missing, and what no game uses.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse } from 'yaml';
import { deliveryOf, gameSchema, spokenLines } from '../src/games/format.ts';
import { missingLines, recordingsOf, voiceFile } from '../src/games/recordings.ts';
import { voices } from '../src/games/voice.ts';

const folderOfGames = 'src/content/games';
const games = readdirSync(folderOfGames).map((name) => gameSchema.parse(parse(readFileSync(join(folderOfGames, name), 'utf8'))));
const { id, model, delivery } = voices.kokoro;
const recordings = recordingsOf('kokoro');
const lines = new Map(games.flatMap((game) => spokenLines(game).map((line) => [voiceFile('kokoro', game, line), [line, delivery[deliveryOf(game)].speed]])));
mkdirSync(recordings, { recursive: true });
const missing = [...lines].filter(([file]) => !existsSync(join(recordings, file)));
const unusedOf = (voice) => {
  const used = new Set(games.flatMap((game) => spokenLines(game).map((line) => voiceFile(voice, game, line))));
  return existsSync(recordingsOf(voice)) ? readdirSync(recordingsOf(voice)).filter((file) => file !== '.DS_Store' && !used.has(file)) : [];
};
const unused = unusedOf('kokoro');

if (process.argv.includes('--check')) {
  for (const [name, { madeWith }] of Object.entries(voices)) {
    const without = games.flatMap((game) => missingLines(name, game).map((line) => `\n  ${game.title}: ${line}`));
    console.log(`${madeWith}: ${without.length ? `no recording of${without.join('')}` : 'every line has a recording'}`);
    const left = unusedOf(name);
    if (left.length) console.log(`No game uses ${left.join(', ')} in ${recordingsOf(name)}`);
  }
  // The games can do without any other voice.
  process.exit(missing.length + unused.length ? 1 : 0);
}
if (missing.length) {
  const folder = process.argv[2];
  if (!folder) throw new Error('Say which folder has the voice, for example: npm run game-voice -- ~/kokoro');
  const list = join(mkdtempSync(join(tmpdir(), 'voice-')), 'lines.json');
  writeFileSync(list, JSON.stringify(missing.map(([file, said]) => [file.replace('.mp3', ''), ...said])));
  const { status, error } = spawnSync('python3', ['scripts/kindergarten-voice.py', folder, list, recordings, model, id], { stdio: 'inherit' });
  if (error) throw new Error(`Install python3 first: ${error.message}`);
  if (status !== 0) process.exit(1);
}
// Only now, because recording can fail. A half file from a run that stopped may be gone already.
for (const file of unused) rmSync(join(recordings, file), { force: true });
console.log(`Recorded ${missing.length} lines and deleted ${unused.length} old ones.`);
