import { readFileSync } from 'node:fs';
import type { APIRoute } from 'astro';
import { spokenLines } from '../../../games/format';
import { getGames } from '../../../games/library';
import { recordingsOf, voiceFile, voiceOf } from '../../../games/recordings';

/** Only the recordings that the games on the site use. */
export const getStaticPaths = async () => {
  const files = new Map((await getGames()).flatMap(({ facts }) => {
    const voice = voiceOf(facts);
    return spokenLines(facts).map((line) => [voiceFile(voice, facts, line), recordingsOf(voice)]);
  }));
  return [...files].map(([file, folder]) => ({ params: { recording: file.replace('.mp3', '') }, props: { path: `${folder}/${file}` } }));
};

export const GET: APIRoute<{ path: string }> = ({ props }) => new Response(new Uint8Array(readFileSync(props.path)), { headers: { 'Content-Type': 'audio/mpeg' } });
