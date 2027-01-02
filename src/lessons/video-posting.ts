/** What GitHub uploads by itself after a merge, for `npm run video -- post` (scripts/video.mjs). The dates are in scripts/video-dates.json. */
import { createHash } from 'node:crypto';
import { getPlannedLesson, plannedLessons, type PlannedLesson } from '../curriculum/catalogue.ts';
import { publishTime, Stop } from './video-upload.ts';

const day = 24 * 60 * 60 * 1000;

/** When a lesson's video goes public, and its Short the day after: at 5 PM, or at 10 AM on a Saturday. Philippine time. */
export function postTimes(date: string): { youtube: string; short: string } {
  const next = new Date(Date.parse(`${date}T00:00:00Z`) + day);
  return { youtube: `${date}T17:00`, short: `${next.toISOString().slice(0, 10)}T${next.getUTCDay() === 6 ? '10' : '17'}:00` };
}

/** Reads scripts/video-dates.json: the date on which each chosen lesson's video goes public. Other videos are unlisted. */
export function readDates(json: string): Map<string, string> {
  const dates = new Map<string, string>(Object.entries(JSON.parse(json)));
  const taken = new Set<string>();
  for (const [id, date] of dates) {
    getPlannedLesson(id);
    const time = /^\d{4}-\d\d-\d\d$/.test(date) ? new Date(`${date}T00:00:00Z`) : new Date(NaN);
    if (Number.isNaN(time.getTime()) || time.toISOString().slice(0, 10) !== date) throw new Stop(`"${date}" for ${id} isn't a date like 2027-01-18.`);
    if (![1, 3, 5].includes(time.getUTCDay())) throw new Stop(`${date} for ${id} isn't a Monday, Wednesday or Friday.`);
    if (taken.has(date)) throw new Stop(`Two videos have the date ${date}.`);
    taken.add(date);
  }
  return dates;
}

export const idsFile = 'scripts/video-ids.json';
export type Ids = Record<string, { youtube?: string; newer?: string[]; short?: string }>;

/**
 * Reads scripts/video-ids.json: the videos on YouTube of lessons whose page doesn't name one yet. `npm run video -- post` writes it.
 * `newer` has every video that replaces the one under `youtube` once it plays. If two of them play and YouTube's list doesn't show which is newer, the first one counts.
 */
export function readIds(json: string): Ids {
  const ids: Ids = JSON.parse(json);
  for (const [lesson, videos] of Object.entries(ids)) {
    getPlannedLesson(lesson);
    for (const [kind, found] of Object.entries(videos))
      for (const id of [found].flat())
        if (!['youtube', 'newer', 'short'].includes(kind) || !/^[\w-]{11}$/.test(id)) throw new Stop(`${idsFile} has a wrong line for ${lesson}: "${kind}": "${id}".`);
    // Earlier runs wrote a single id here, not a list.
    if (videos.newer) videos.newer = [videos.newer].flat();
  }
  return ids;
}

export type Step = { when: 'now' } | { when: 'at'; youtube: string; short: string } | { when: 'later' } | { when: 'passed' };

/** What to do with a lesson's files now. Facebook takes a Reel 29 days ahead at most, so an earlier upload would leave the Reel out. */
export function stepFor(date: string | undefined, now = new Date()): Step {
  if (!date) return { when: 'now' };
  const { youtube, short } = postTimes(date);
  let first: Date;
  try {
    first = publishTime(youtube, new Date(now.getTime() + 60 * 60 * 1000));
  } catch {
    return { when: 'passed' };
  }
  return first.getTime() - now.getTime() > 27 * day ? { when: 'later' } : { when: 'at', youtube, short };
}

/** Lessons whose video is written but not on the lesson's page yet, those with a date first. */
export const waitingVideos = (scripted: (plan: PlannedLesson) => boolean, filmed: (plan: PlannedLesson) => boolean, dates: Map<string, string>): PlannedLesson[] =>
  plannedLessons.filter((plan) => scripted(plan) && !filmed(plan))
    .sort((a, b) => (dates.get(a.id) ?? '9999').localeCompare(dates.get(b.id) ?? '9999'));

/** Names the finished files after what they were made from, so that only the files that a person watched are uploaded. */
export const madeName = (id: string, sources: string[]) =>
  `${id}-${createHash('sha256').update(JSON.stringify([getPlannedLesson(id).title, ...sources])).digest('hex').slice(0, 12)}`;
