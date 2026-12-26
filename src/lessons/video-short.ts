/** The Short of a lesson, for `npm run video -- short` (scripts/video.mjs). The drawing is in scripts/short/. */
import { getPlannedLesson, getSubject } from '../curriculum/catalogue.ts';
import { getLevel } from '../curriculum/levels.ts';
import { checkVoice } from './video-full.ts';
import { Stop } from './video-upload.ts';

export interface ShortParts {
  /** scripts/short/kit.js, and the lesson's own puzzle from that folder. */
  kit: string; puzzle: string;
  /** scripts/thumbnail/look.css, so a Short has the colors of the lesson's thumbnail. */
  look: string;
  font: Uint8Array; mulat: string; siteName: string;
}

/** How to spell a name so that the English voice says it right. Only the voice gets this: the screen shows the name itself. */
const spoken: Record<string, string> = { Mulat: 'Moolaht' };

/** A scene for Khan Explainer that needs no other file. */
export function shortScene(planId: string, { kit, puzzle, look, font, mulat, siteName }: ShortParts): string {
  checkVoice(planId);
  const plan = getPlannedLesson(planId);
  const level = getLevel(plan.level);
  const colors = look.match(new RegExp(`^\\.${level.reading} \\{(.*)\\}`, 'm'))![1];
  const color = (name: string) => colors.match(new RegExp(`--${name}: ([^;]+);`))![1];
  const base64 = (data: Uint8Array | string) => Buffer.from(data).toString('base64');
  const facts = {
    back: color('back'), text: color('text'),
    title: plan.title, lesson: `${level.name} ${getSubject(plan.subject).name}`,
    site: siteName, siteSpoken: spoken[siteName] ?? siteName.replace(/([a-z])([A-Z])/g, '$1 $2'),
    font: base64(font),
    // A canvas cuts a drawing off at its edge, and Mulat's ears reach past it.
    mulat: base64(mulat.replace('viewBox="0 0 120 120"', 'viewBox="-8 -8 136 136" width="544" height="544"')),
  };
  return `const LOOK = ${JSON.stringify(facts)};\n${kit}\n${puzzle}`;
}

/** When the ticks and the chime sound, in seconds, from the times that Khan Explainer prints. kit.js fixes which beat is which. */
export function soundTimes(printed: string): { ticks: number[]; chime: number } {
  const starts = [...printed.matchAll(/^beat \d+\s+([\d.]+)s/gm)].map((found) => Number(found[1]));
  if (starts.length !== 8) throw new Stop(`Khan Explainer should have made 8 beats, but it printed ${starts.length}:\n${printed}`);
  return { ticks: [0, 1, 2].map((second) => starts[2] + second), chime: starts[5] };
}
