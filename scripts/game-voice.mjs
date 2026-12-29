/**
 * Records the lines of the games that have no recording yet, with ElevenLabs, and deletes the recordings that no game uses:
 * `node --env-file=.env scripts/game-voice.mjs`. It pays for each new line once.
 * Add `--check` to only say what is missing.
 */
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { parse } from 'yaml';
import { deliveryOf, gameSchema, spokenLines, voiceFile } from '../src/games/format.ts';
import { delivery as settings, gameVoice, voiceModel } from '../src/games/voice.ts';
import { record } from './record-voice.mjs';

const games = 'src/content/games';
const voices = 'public/voice/games';
const lines = new Map(readdirSync(games).flatMap((name) => {
  const game = gameSchema.parse(parse(readFileSync(`${games}/${name}`, 'utf8')));
  const delivery = deliveryOf(game);
  return spokenLines(game).map((line) => [voiceFile(line, delivery), { line, voice: gameVoice, model: voiceModel, settings: settings[delivery] }]);
}));
mkdirSync(voices, { recursive: true });
const missing = [...lines].filter(([file]) => !existsSync(`${voices}/${file}`)).map(([file, line]) => ({ file, ...line }));
const unused = readdirSync(voices).filter((file) => !lines.has(file));
const letters = missing.reduce((sum, { line }) => sum + line.length, 0);
console.log(`${lines.size} lines, ${missing.length} without a recording (${letters} characters), ${unused.length} recordings that no game uses`);

if (process.argv.includes('--check')) {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `missing=${JSON.stringify(missing)}\n`);
} else {
  if (missing.length) await record(voices, missing);
  // Only now, because recording can fail. It may have used up a half file that was left here.
  for (const file of unused) rmSync(`${voices}/${file}`, { force: true });
}
