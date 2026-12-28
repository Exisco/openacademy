/** The Short of a lesson, for `npm run video -- short` (scripts/video.mjs). The drawing is in scripts/short/. */
import { getPlannedLesson, getSubject } from '../curriculum/catalogue.ts';
import { getLevel } from '../curriculum/levels.ts';
import { checkVoice, faceForCanvas, sayName, type Voice } from './video-full.ts';
import { Stop } from './video-upload.ts';

export interface ShortParts {
  /** scripts/short/kit.js, and the lesson's own puzzle from that folder. */
  kit: string; puzzle: string;
  /** scripts/thumbnail/look.css, so a Short has the colors of the lesson's thumbnail. */
  look: string;
  font: Uint8Array; mulat: string; siteName: string; voice: Voice;
}

/** A scene for Khan Explainer that needs no other file. */
export function shortScene(planId: string, { kit, puzzle, look, font, mulat, siteName, voice }: ShortParts): string {
  checkVoice(planId);
  const plan = getPlannedLesson(planId);
  const level = getLevel(plan.level);
  const colors = look.match(new RegExp(`^\\.${level.reading} \\{(.*)\\}`, 'm'))![1];
  const color = (name: string) => colors.match(new RegExp(`--${name}: ([^;]+);`))![1];
  const facts = {
    back: color('back'), text: color('text'),
    title: plan.title, lesson: `${level.name} ${getSubject(plan.subject).name}`,
    site: siteName, siteSpoken: sayName(siteName),
    font: Buffer.from(font).toString('base64'), mulat: faceForCanvas(mulat), voice: voice.scene,
  };
  return `const LOOK = ${JSON.stringify(facts)};\n${kit}\n${puzzle}`;
}

/** When the ticks and the chime sound, in seconds, from the times that Khan Explainer prints. kit.js fixes which beat is which. */
export function soundTimes(printed: string): { ticks: number[]; chime: number } {
  const starts = [...printed.matchAll(/^beat \d+\s+([\d.]+)s/gm)].map((found) => Number(found[1]));
  if (starts.length !== 8) throw new Stop(`Khan Explainer should have made 8 beats, but it printed ${starts.length}:\n${printed}`);
  return { ticks: [0, 1, 2].map((second) => starts[2] + second), chime: starts[5] };
}
