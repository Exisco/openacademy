/** A lesson's full video, for `npm run video -- make` and `next` (scripts/video.mjs). The drawing is in scripts/full/. */
import { createHash } from 'node:crypto';
import { getPlannedLesson, plannedLessons, subjects, type PlannedLesson } from '../curriculum/catalogue.ts';
import { levels } from '../curriculum/levels.ts';
import { Stop, type Kind } from './video-upload.ts';

/** Stops for a lesson that the free voice can't speak. */
export function checkVoice(planId: string): void {
  if (getPlannedLesson(planId).language !== 'en') throw new Stop('The voice speaks only English, and this lesson is in another language.');
}

/** Who speaks: what Khan Explainer's scene asks for, and what it prints when it has used that voice. */
export interface Voice { name: string; scene: Record<string, unknown> }
/** The voice from ElevenLabs if one is set, or else the free one. Only the command that sends the words needs the key, so none is asked for here. */
export function videoVoice(env: Record<string, string | undefined>): Voice {
  // A secret is easily pasted with a line break at its end, and ElevenLabs wouldn't find that voice.
  const key = env.ELEVENLABS_API_KEY, voice = env.ELEVENLABS_VOICE_ID?.trim();
  // With only the key, the free voice would take over without a word.
  if (key && !voice) throw new Stop('ElevenLabs also needs ELEVENLABS_VOICE_ID. Set both, or neither for the free voice.');
  if (!voice) return { name: 'Phonon Juniper', scene: { phonon: 'Juniper' } };
  return { name: 'ElevenLabs', scene: { eleven: { voice, settings } } };
}
// It pauses a lot between short lines. At 0.9, five readings of one script lasted 66 to 90 seconds, and Ian liked the one of 66.
const settings = { speed: 1.05 };

/** What Khan Explainer tells about a scene. */
export interface SceneMeta { eleven?: object; gap?: number; beats: { say: string; dur?: number }[] }
/** What ElevenLabs should read for a scene, and how many seconds the video lasts beyond the speech. */
export function voiceRequest({ eleven, gap = 0, beats }: SceneMeta): { text: string; around: number } {
  if (!eleven) throw new Stop('This scene has another voice than ElevenLabs. Set ELEVENLABS_VOICE_ID.');
  const silent = beats.filter((beat) => !beat.say).reduce((sum, beat) => sum + (beat.dur || 1), 0);
  return {
    text: beats.map((beat) => beat.say).filter(Boolean).join(' '),
    // It leaves 0.3 seconds before the first word and 1 after the last.
    around: 1.3 + silent + gap * (beats.length - 1),
  };
}
/**
 * What Khan Explainer would send to ElevenLabs for a text, so that a job without its packages can send it.
 * If a new version of it asks in another way, it finds no recording and stops.
 */
export function voiceBody(text: string): string {
  // Each character is paid for, and 75 seconds of speech have about 1,200.
  if (typeof text !== 'string' || !text || text.length > 2000) throw new Stop('The words for ElevenLabs are missing, or longer than 2000 characters.');
  return JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: settings });
}
/**
 * Has ElevenLabs read a text once. Gives its answer for Khan Explainer, and when the last word ends. `until` is when to stop asking,
 * and `most` how often to ask.
 */
export async function record(voice: string, key: string, body: string, until: number, most = 4, get: typeof fetch = fetch, wait = (ms: number) => new Promise<void>((next) => setTimeout(next, ms))): Promise<{ take: string; seconds: number }> {
  let broken = 0;
  for (let tries = 1; ; tries++) {
    if (Date.now() > until) throw new Stop('There was no time left to record it.');
    let reply: Response, take: string;
    try {
      reply = await get(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}/with-timestamps`, { method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json' }, body, signal: AbortSignal.timeout(120_000) });
      take = await reply.text();
    } catch (error) {
      // A broken connection often works the next time. ElevenLabs may have read the text and counted it, so ask only once more.
      if (++broken === 2 || tries === most) {
        // Node says only "fetch failed", and keeps the reason in the cause. Its message is empty when several addresses failed.
        const { message, cause } = error as { message: string; cause?: { message?: string; code?: string } };
        const reason = cause?.message || cause?.code;
        throw new Stop(`ElevenLabs didn't answer: ${message}${reason ? ` (${reason})` : ''}`);
      }
      await wait(tries * 5000);
      continue;
    }
    if (reply.ok) {
      const seconds = JSON.parse(take).alignment?.character_end_times_seconds?.at(-1);
      if (!(seconds > 0)) throw new Stop('ElevenLabs sent a recording without the times of its words.');
      return { take, seconds };
    }
    // Too many requests at once, or trouble at ElevenLabs, often passes. The message is kept where others can read it, so the voice's id,
    // a secret, is taken out.
    if (tries === most || (reply.status !== 429 && reply.status < 500)) throw new Stop(`ElevenLabs answered ${reply.status}: ${take.replaceAll(voice.trim(), 'ELEVENLABS_VOICE_ID')}`);
    await wait(tries * 5000);
  }
}
/** The name under which Khan Explainer looks for a recording. */
export const takeName = (voice: string, body: string) => `${createHash('sha1').update(voice + body).digest('hex').slice(0, 12)}.json`;

/** How to spell a name so that the English voice says it right. Only the voice gets this: the screen shows the name itself. */
const spoken: Record<string, string> = { Mulat: 'Moolaht' };
export const sayName = (name: string) => spoken[name] ?? name.replace(/([a-z])([A-Z])/g, '$1 $2');

/** Mulat's face for a canvas, in base64. A canvas cuts a drawing off at its edge, and Mulat's ears reach past it. */
export const faceForCanvas = (svg: string) =>
  Buffer.from(svg.replace('viewBox="0 0 120 120"', 'viewBox="-8 -8 136 136" width="544" height="544"')).toString('base64');

/** A scene for Khan Explainer that needs no other file: scripts/full/kit.js, and the lesson's own file from that folder. */
export function fullScene(planId: string, { kit, lesson, mulat, siteName, voice }: { kit: string; lesson: string; mulat: string; siteName: string; voice: Voice }): string {
  checkVoice(planId);
  return `const SITE = ${JSON.stringify({ name: siteName, spoken: sayName(siteName), mulat: faceForCanvas(mulat), voice: voice.scene })};\n${kit}\n${lesson}`;
}

/** What a finished video or Short must be. `seconds` allows a little around what we ask for: 30 to 60, and about 20. */
const wanted: Record<Kind, { width: number; height: number; seconds: [number, number] }> = {
  youtube: { width: 1920, height: 1080, seconds: [30, 75] },
  short: { width: 1080, height: 1920, seconds: [12, 35] },
};

/** How many seconds a length is inside the limits. Below 0, it is outside them. */
export const secondsInside = (kind: Kind, seconds: number) => Math.min(seconds - wanted[kind].seconds[0], wanted[kind].seconds[1] - seconds);
/** Whether a finished video lasts as long as it should. An estimate needs a `margin`, in seconds. */
export const lastsWell = (kind: Kind, seconds: number, margin = 0) => secondsInside(kind, seconds) >= margin;

export interface Made { width: number; height: number; seconds: number; /** The average volume in dB, as ffmpeg's volumedetect prints it. */ volume: number }

/** What is wrong with a finished video, in plain words. `printed` is what Khan Explainer said while it made it, and `voice` is the name of the one that should speak. */
export function problemsOf(kind: Kind, printed: string, { width, height, seconds, volume }: Made, voice: string): string[] {
  const { seconds: [least, most], ...size } = wanted[kind];
  const found = [...printed.matchAll(/^WARN (.*)$/gm)].map(([, warning]) => warning);
  // Without the narrator, Khan Explainer quietly speaks with the computer's own voice.
  const heard = printed.match(/^voice (.*)$/m)?.[1];
  if (heard !== voice) found.push(`the voice is "${heard}", not ${voice}`);
  if (width !== size.width || height !== size.height) found.push(`it is ${width} by ${height}, not ${size.width} by ${size.height}`);
  if (!lastsWell(kind, seconds)) found.push(`it lasts ${Math.round(seconds)} seconds, not ${least} to ${most}`);
  if (!(volume > -40)) found.push(`it is almost silent (${volume} dB)`);
  return found;
}

/**
 * Lessons that could have a video and don't, best first. The subject with the fewest videos comes first,
 * then its grade with the fewest, so that no subject or grade waits for another to be finished.
 */
export function videoQueue(written: (plan: PlannedLesson) => boolean, filmed: (plan: PlannedLesson) => boolean): PlannedLesson[] {
  const able = plannedLessons.filter((plan) => plan.language === 'en' && written(plan));
  const done = able.filter(filmed), left = able.filter((plan) => !done.includes(plan)), queue: PlannedLesson[] = [];
  const place = (plan: PlannedLesson) => [
    done.filter((other) => other.subject === plan.subject).length,
    done.filter((other) => other.subject === plan.subject && other.level === plan.level).length,
    levels.findIndex((level) => level.id === plan.level),
    subjects.findIndex((subject) => subject.id === plan.subject),
  ];
  while (left.length) {
    const [next] = left.map((plan) => ({ plan, at: place(plan) })).sort((a, b) => a.at.map((value, i) => value - b.at[i]).find(Boolean) ?? 0);
    left.splice(left.indexOf(next.plan), 1);
    done.push(next.plan);
    queue.push(next.plan);
  }
  return queue;
}
