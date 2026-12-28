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
  const { ELEVENLABS_API_KEY: key, ELEVENLABS_VOICE_ID: voice } = env;
  // With only the key, the free voice would take over without a word.
  if (key && !voice) throw new Stop('ElevenLabs also needs ELEVENLABS_VOICE_ID. Set both, or neither for the free voice.');
  if (!voice) return { name: 'Phonon Juniper', scene: { phonon: 'Juniper' } };
  // It pauses a lot between short lines. At 0.9, five readings of one script lasted 66 to 90 seconds, and Ian liked the one of 66.
  return { name: 'ElevenLabs', scene: { eleven: { voice, settings: { speed: 1.05 } } } };
}

/** What Khan Explainer tells about a scene. */
export interface SceneMeta { eleven?: { settings: object }; gap?: number; beats: { say: string; dur?: number }[] }
/**
 * What Khan Explainer would send to ElevenLabs for a scene, so that a job without its packages can send it, and how many seconds
 * the video lasts beyond the speech. If a new version of it asks in another way, it finds no recording and stops.
 */
export function voiceRequest({ eleven, gap = 0, beats }: SceneMeta): { body: string; around: number } {
  if (!eleven) throw new Stop('This scene has another voice than ElevenLabs. Set ELEVENLABS_VOICE_ID.');
  const silent = beats.filter((beat) => !beat.say).reduce((sum, beat) => sum + (beat.dur || 1), 0);
  return {
    body: JSON.stringify({ text: beats.map((beat) => beat.say).filter(Boolean).join(' '), model_id: 'eleven_multilingual_v2', voice_settings: eleven.settings }),
    // It leaves 0.3 seconds before the first word and 1 after the last.
    around: 1.3 + silent + gap * (beats.length - 1),
  };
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

/** Whether a finished video lasts as long as it should. */
export const lastsWell = (kind: Kind, seconds: number) => seconds >= wanted[kind].seconds[0] && seconds <= wanted[kind].seconds[1];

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
