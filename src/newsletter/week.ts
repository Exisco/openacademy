/** Which lessons a weekly email is about, and whether it is time to send it. */
const day = 86_400_000;

/**
 * The last full week, from a Saturday at 8 AM in the Philippines to the next, which is midnight UTC. It is the same however late
 * or often the job runs, so no lesson is left out or sent twice.
 */
export function lastWeek(now: number) {
  const today = Math.floor(now / day) * day;
  const end = today - ((new Date(today).getUTCDay() + 1) % 7) * day;
  return { start: end - 7 * day, end, name: new Date(end).toISOString().slice(0, 10) };
}

/** On Saturday, and on Sunday for what failed the day before. */
export const isTimeToSend = (now: number) => now - lastWeek(now).end < 2 * day;

/** On Sunday. No later run covers that week. */
export const isLastTry = (now: number) => isTimeToSend(now) && !isTimeToSend(now + day);

const idOf =(path: string) => path.split('/').at(-1)!.replace(/\.\w+$/, '');
/** The ids of the lessons that are in the second list of files only. A lesson that moved to another folder isn't new. */
export function newIn(before: string[], after: string[]) {
  const old = new Set(before.map(idOf));
  return after.map(idOf).filter((id) => !old.has(id));
}

/** The grades with a new lesson that is still in our files but not on the live site, such as when putting it online failed. */
export function gradesNotLive(added: string[], live: { has(id: string): boolean }, files: string[]) {
  const late = files.filter((path) => added.includes(idOf(path)) && !live.has(idOf(path)));
  return new Set(late.map((path) => (path.includes('/kindergarten/') ? 'kinder' : path.split('/').at(-3)!)));
}

/** Resend's name for the broadcast of one grade and week. Only we see it, and a second run knows by it what is done. */
export const broadcastName = (gradeId: string, week: string) => `${gradeId} ${week}`;
