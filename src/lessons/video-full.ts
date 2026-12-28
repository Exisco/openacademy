/** A lesson's full video, for `npm run video -- make` and `next` (scripts/video.mjs). The drawing is in scripts/full/. */
import { ageGroup, delivery, voiceModel, type AgeGroup } from '../config/voice.ts';
import { getPlannedLesson, plannedLessons, subjects, type PlannedLesson } from '../curriculum/catalogue.ts';
import { levels } from '../curriculum/levels.ts';
import { Stop, type Kind } from './video-upload.ts';

/** Stops for a lesson that the free voice can't speak. */
export function checkVoice(planId: string): void {
  if (getPlannedLesson(planId).language !== 'en') throw new Stop('The voice speaks only English, and this lesson is in another language.');
}

/** Who speaks, and to which age: what Khan Explainer's scene asks for, and what it prints when it has used that voice. */
export interface Voice { name: string; scene: Record<string, unknown>; age: AgeGroup }
/** The voice for a lesson: from ElevenLabs if its key and voice are set, or else the free one, which reads to every age alike. The key stays in the environment, where Khan Explainer reads it. */
export function videoVoice(planId: string, env: Record<string, string | undefined>): Voice {
  const age = ageGroup(getPlannedLesson(planId).level);
  const { ELEVENLABS_API_KEY: key, ELEVENLABS_VOICE_ID: voice } = env;
  if (!key && !voice) return { name: 'Phonon Juniper', scene: { phonon: 'Juniper' }, age };
  // With only one of them, the free voice would take over without a word.
  if (!key || !voice) throw new Stop(`ElevenLabs also needs ${key ? 'ELEVENLABS_VOICE_ID' : 'ELEVENLABS_API_KEY'}. Set both, or neither for the free voice.`);
  return { name: 'ElevenLabs', scene: { eleven: { voice, model: voiceModel, settings: delivery[age] } }, age };
}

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

/**
 * What a finished video or Short must be. `seconds` allows a little around what we ask for: 30 to 60, and about 20.
 * `slow` is the longest for the youngest, whom ElevenLabs reads to more slowly. Lines for them are also shorter, and each brings a pause.
 * A video's 92 is worked out, not timed: the 87 to 96 seconds at speed 0.9 (src/config/voice.ts) come to about 82 to 91 at 0.95.
 */
const wanted: Record<Kind, { width: number; height: number; seconds: [number, number]; slow: number }> = {
  youtube: { width: 1920, height: 1080, seconds: [30, 75], slow: 92 },
  short: { width: 1080, height: 1920, seconds: [12, 35], slow: 40 },
};

/** The shortest and longest that a video may be. The free voice reads to every age at the same pace, so it gets no extra time. */
function lengths(kind: Kind, { name, age }: Voice): [number, number] {
  const { seconds: [least, most], slow } = wanted[kind];
  return [least, name === 'ElevenLabs' && age === 'young' ? slow : most];
}
/** Whether a finished video lasts as long as it should. */
export function lastsWell(kind: Kind, seconds: number, voice: Voice): boolean {
  const [least, most] = lengths(kind, voice);
  return seconds >= least && seconds <= most;
}

export interface Made { width: number; height: number; seconds: number; /** The average volume in dB, as ffmpeg's volumedetect prints it. */ volume: number }

/** What is wrong with a finished video, in plain words. `printed` is what Khan Explainer said while it made it, and `voice` is the one that should speak. */
export function problemsOf(kind: Kind, printed: string, { width, height, seconds, volume }: Made, voice: Voice): string[] {
  const size = wanted[kind], [least, most] = lengths(kind, voice);
  const found = [...printed.matchAll(/^WARN (.*)$/gm)].map(([, warning]) => warning);
  // Without the narrator, Khan Explainer quietly speaks with the computer's own voice.
  const heard = printed.match(/^voice (.*)$/m)?.[1];
  if (heard !== voice.name) found.push(`the voice is "${heard}", not ${voice.name}`);
  if (width !== size.width || height !== size.height) found.push(`it is ${width} by ${height}, not ${size.width} by ${size.height}`);
  if (!lastsWell(kind, seconds, voice)) found.push(`it lasts ${Math.round(seconds)} seconds, not ${least} to ${most}`);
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
