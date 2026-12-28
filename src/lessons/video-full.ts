/** A lesson's full video, for `npm run video -- make` and `next` (scripts/video.mjs). The drawing is in scripts/full/. */
import { getPlannedLesson, plannedLessons, subjects, type PlannedLesson } from '../curriculum/catalogue.ts';
import { levels } from '../curriculum/levels.ts';
import { Stop, type Kind } from './video-upload.ts';

/** Stops for a lesson that the free voice can't speak. */
export function checkVoice(planId: string): void {
  if (getPlannedLesson(planId).language !== 'en') throw new Stop('The voice speaks only English, and this lesson is in another language.');
}

/** Stops for the one approved video with another voice, until it is up. For when GitHub has its files: new ones would have the same name, and be posted instead. */
export function checkApproved(planId: string, filmed: boolean): void {
  if (planId === 'things-i-love-to-do' && !filmed) throw new Stop("This lesson's approved video has another voice and isn't on the lesson's page yet. A new one would be posted in its place.");
}

/** Who reads our videos: Khan Explainer's free Phonon voice. `fullScene` and `shortScene` pass it to each kit.js. It speaks only English. */
export const narrator = 'Juniper';

/** How to spell a name so that the English voice says it right. Only the voice gets this: the screen shows the name itself. */
const spoken: Record<string, string> = { Mulat: 'Moolaht' };
export const sayName = (name: string) => spoken[name] ?? name.replace(/([a-z])([A-Z])/g, '$1 $2');

/** Mulat's face for a canvas, in base64. A canvas cuts a drawing off at its edge, and Mulat's ears reach past it. */
export const faceForCanvas = (svg: string) =>
  Buffer.from(svg.replace('viewBox="0 0 120 120"', 'viewBox="-8 -8 136 136" width="544" height="544"')).toString('base64');

/** A scene for Khan Explainer that needs no other file: scripts/full/kit.js, and the lesson's own file from that folder. */
export function fullScene(planId: string, { kit, lesson, mulat, siteName }: { kit: string; lesson: string; mulat: string; siteName: string }): string {
  checkVoice(planId);
  return `const SITE = ${JSON.stringify({ name: siteName, spoken: sayName(siteName), mulat: faceForCanvas(mulat), voice: { phonon: narrator } })};\n${kit}\n${lesson}`;
}

/** What a finished video or Short must be. `seconds` allows a little around what we ask for: 30 to 60, and about 20. */
const wanted: Record<Kind, { width: number; height: number; seconds: [number, number] }> = {
  youtube: { width: 1920, height: 1080, seconds: [30, 75] },
  short: { width: 1080, height: 1920, seconds: [12, 35] },
};

export interface Made { width: number; height: number; seconds: number; /** The average volume in dB, as ffmpeg's volumedetect prints it. */ volume: number }

/** What is wrong with a finished video, in plain words. `printed` is what Khan Explainer said while it made it. */
export function problemsOf(kind: Kind, printed: string, { width, height, seconds, volume }: Made): string[] {
  const { seconds: [least, most], ...size } = wanted[kind];
  const found = [...printed.matchAll(/^WARN (.*)$/gm)].map(([, warning]) => warning);
  // Without the narrator, Khan Explainer quietly speaks with the computer's own voice.
  const voice = printed.match(/^voice (.*)$/m)?.[1];
  if (voice !== `Phonon ${narrator}`) found.push(`the voice is "${voice}", not ${narrator}`);
  if (width !== size.width || height !== size.height) found.push(`it is ${width} by ${height}, not ${size.width} by ${size.height}`);
  if (!(seconds >= least && seconds <= most)) found.push(`it lasts ${Math.round(seconds)} seconds, not ${least} to ${most}`);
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
