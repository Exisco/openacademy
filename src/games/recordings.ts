/** The recordings of the games' lines, and which voice a game has on the site. */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { deliveryOf, spokenLines, type GameFile } from './format.ts';
import { voices, type VoiceName } from './voice.ts';

type Spoken = Pick<GameFile, 'ages' | 'steps' | 'finish'>;

/** Every voice keeps its recordings, also while it is off. The free voice's are always on the site, and another's only while a game uses them. */
export const recordingsOf = (voice: VoiceName) => `src/content/game-voices/${voice}`;

/** The recording's name comes from its words, the voice and how it speaks. After a change to any of them, nobody hears an old recording. */
export const voiceFile = (voice: VoiceName, game: Pick<GameFile, 'ages'>, line: string) => {
  const { id, model, delivery } = voices[voice];
  return `${createHash('sha256').update(JSON.stringify([id, model, delivery[deliveryOf(game)], line])).digest('hex').slice(0, 12)}.mp3`;
};
export const missingLines = (voice: VoiceName, game: Spoken) => spokenLines(game).filter((line) => !existsSync(`${recordingsOf(voice)}/${voiceFile(voice, game, line)}`));

/** Only the exact word turns it on, and on Cloudflare only for the live site, because pull requests get the same variables. */
export const elevenLabsOn = ({ ELEVENLABS_ENABLED: wanted, WORKERS_CI_BRANCH: branch = 'main' }: Partial<Record<string, string>>) => wanted === 'true' && branch === 'main';

/** The free voice, unless ElevenLabs is on and has said every line of the game. */
export const voiceOf = (game: Spoken, settings: Partial<Record<string, string>> = process.env, missing = missingLines('elevenlabs', game)): VoiceName =>
  elevenLabsOn(settings) && !missing.length ? 'elevenlabs' : 'kokoro';
