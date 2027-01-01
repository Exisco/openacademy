/** How long a parent can pause the emails. The page, the server and the daily job all use this. */
const day = 86_400_000;

/** The date in the Philippines, such as 2027-01-09, `days` from now. */
export const dateIn = (days: number, now = Date.now()) => new Date(now + 8 * 3_600_000 + days * day).toISOString().slice(0, 10);
/** The day that the page suggests, and the last one that a parent can choose: about a school holiday, and half a year. */
export const usualPause = 28;
export const longestPause = 183;

/** From tomorrow to the last day. */
export function isPauseEnd(date: unknown, now = Date.now()): date is string {
  if (typeof date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(date) || date < dateIn(1, now) || date > dateIn(longestPause, now)) return false;
  const real = new Date(date);
  // 30 February is no date, and some browsers read it as 2 March.
  return !Number.isNaN(real.getTime()) && real.toISOString().startsWith(date);
}
