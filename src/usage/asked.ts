/**
 * When this device may ask about rating Mulat again: a week after "Not now", and three months after a score.
 * It also remembers which lessons someone rated, so that each counts once. It keeps only that and those two days, and never sends them.
 * Storage may be blocked, and then nothing is remembered.
 */
const waits = { rated: 90, declined: 7 } as const;
const keys = { rated: 'rated-mulat', declined: 'rate-mulat-later' } as const;
type Reason = keyof typeof waits;
/** Such as 2026-12-31. Days written like this can be compared as text. */
const dayIn = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

export function isWaiting(reason: Reason) {
  try {
    const until = localStorage.getItem(keys[reason]) ?? '';
    // A day further away than any wait comes from a clock that was wrong, and must not hide the question for years.
    return until > dayIn(0) && until <= dayIn(waits[reason]);
  } catch {
    return false;
  }
}
export function remember(reason: Reason) {
  try {
    localStorage.setItem(keys[reason], dayIn(waits[reason]));
  } catch {}
}

/** The ids of the lessons, with a space between them. */
const lessonsKey = 'rated-lessons';
export function hasAnswered(lesson: string) {
  try {
    return (localStorage.getItem(lessonsKey) ?? '').split(' ').includes(lesson);
  } catch {
    return false;
  }
}
/** Remembers that someone rated a lesson, or forgets it if their answer didn't arrive. */
export function rememberAnswer(lesson: string, arrived = true) {
  try {
    const others = (localStorage.getItem(lessonsKey) ?? '').split(' ').filter((id) => id && id !== lesson);
    localStorage.setItem(lessonsKey, [...others, ...(arrived ? [lesson] : [])].join(' '));
  } catch {}
}
