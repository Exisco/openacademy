/** Slows down floods of counts, requests, codes and logins, without keeping anyone's internet address. */
import type { Env } from './worker';

/** A scrambled form of some words, so that a row of `tries` names nobody. */
async function scramble({ BETTER_AUTH_SECRET }: Env, ...words: (string | number)[]) {
  const text = new TextEncoder();
  const secret = await crypto.subtle.importKey('raw', text.encode(BETTER_AUTH_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mixed = new Uint8Array(await crypto.subtle.sign('HMAC', secret, text.encode(JSON.stringify(words))));
  return [...mixed].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** The row that counts `what` for `who` in this hour or day, and when that ends. */
async function rowFor(env: Env, what: string, who: string, hours: number, now: number) {
  const length = hours * 3_600_000;
  const turn = Math.floor(now / length);
  // The hour or day is part of it, so the same person's rows can't be matched with each other.
  return { key: await scramble(env, what, who, hours, turn), endsAt: (turn + 1) * length };
}

/**
 * Counts one more try. True if `who` already did `what` `most` times in this hour or day.
 * One statement, so tries at the same moment all count. Past the limit it writes nothing, so a flood can't use up the database's daily writes.
 */
export async function isTooMany(env: Env, what: string, who: string, most: number, hours: number, now = Date.now()) {
  const { key, endsAt } = await rowFor(env, what, who, hours, now);
  const counted = await env.DB.prepare('INSERT INTO tries (key, n, ends_at) VALUES (?, 1, ?) ON CONFLICT (key) DO UPDATE SET n = n + 1 WHERE n < ? RETURNING n')
    .bind(key, endsAt, most).first();
  return !counted;
}

/**
 * Takes back one try that `isTooMany` counted, for something that didn't happen after all. `now` must be the same as there.
 * If the database fails it only logs that, so that the reason why the thing didn't happen isn't lost.
 */
export async function giveBack(env: Env, what: string, who: string, hours: number, now: number) {
  try {
    const { key } = await rowFor(env, what, who, hours, now);
    await env.DB.prepare('UPDATE tries SET n = n - 1 WHERE key = ? AND n > 0').bind(key).run();
  } catch (error) {
    console.error('Giving back a try:', error instanceof Error ? error.message : '');
  }
}

/** The same question, but it only looks and never writes. */
export async function isUsedUp(env: Env, what: string, who: string, most: number, hours: number, now = Date.now()) {
  const { key } = await rowFor(env, what, who, hours, now);
  return Boolean(await env.DB.prepare('SELECT 1 FROM tries WHERE key = ? AND n >= ?').bind(key, most).first());
}

/** Starts the wait. False if one is running already, and then it writes nothing. One statement, so of several at the same moment only one gets true. */
export async function startWait(env: Env, what: string, who: string, seconds: number, now = Date.now()) {
  return Boolean(await env.DB.prepare('INSERT INTO tries (key, n, ends_at) VALUES (?1, 1, ?2) ON CONFLICT (key) DO UPDATE SET ends_at = ?2 WHERE ends_at <= ?3 RETURNING n')
    .bind(await scramble(env, what, who), now + seconds * 1000, now).first());
}

/** The internet connection a request comes from. A school or a phone network can share one between many people, so limits on it must be generous. */
export function sourceOf(request: Request) {
  const address = request.headers.get('CF-Connecting-IP') ?? '';
  if (!address.includes(':')) return address;
  // One home gets a whole block of new-style addresses, and could use a new one for each try. We count by the first 56 bits: three groups and
  // half of the fourth. Some providers give a home less than that, and a few give more.
  const [start, end] = address.toLowerCase().split('::');
  const groups = start ? start.split(':') : [];
  if (end !== undefined) groups.push(...Array<string>(Math.max(0, 8 - groups.length - (end ? end.split(':').length : 0))).fill('0'), ...(end ? end.split(':') : []));
  return groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, '')).join(':').replace(/[^:]{1,2}$/, '');
}

/** More bytes than any message needs, apart from a teacher's draft. */
export const longestBody = 5000;

/** The body as text, or null if it is too long. It stops reading there, so a huge one can't fill the server's memory. */
export async function readShort(request: Request, longest = longestBody) {
  const parts = new TextDecoder();
  let text = '';
  let size = 0;
  // Leaving the loop early also stops the sender.
  for await (const part of (request.body ?? []) as AsyncIterable<Uint8Array>) {
    size += part.length;
    if (size > longest) return null;
    text += parts.decode(part, { stream: true });
  }
  return text + parts.decode();
}

/**
 * True if too many messages of this kind came in the last minute from one kind of browser on this internet connection, or from the connection.
 * The browser's name is easy to fake, so the second limit holds whatever it says. A flood that the first one stops doesn't count towards the
 * second, so others on the same connection can go on. The limits are in wrangler.jsonc.
 * Cloudflare does the counting, close to the visitor, so it uses none of the database and we store neither the address nor the browser.
 */
export async function isFlood({ PER_BROWSER, PER_CONNECTION }: Env, request: Request, kind: string) {
  const connection = `${kind} ${sourceOf(request)}`;
  const browser = (request.headers.get('User-Agent') ?? '').slice(0, 300);
  return !(await PER_BROWSER.limit({ key: `${connection} ${browser}` })).success || !(await PER_CONNECTION.limit({ key: connection })).success;
}

/**
 * How many rows counts, exams and both kinds of ratings may write in a day, all together. The free plan stops the whole database after 100,000,
 * until midnight UTC, so this leaves the rest for the two totals below, teachers and the daily cleanup. Raise it on a paid plan.
 */
export const rowsADay = 75_000;
/** The same for counting tries of the teacher area's public forms. It is apart, so a flood of counts can't keep teachers out, or the other way round. */
export const formRowsADay = 10_000;
/** The same for asking for new lessons by email. The 80 emails of a day need about 700. */
export const signUpRowsADay = 5_000;
const dayTotals = { rows: rowsADay, forms: formRowsADay, 'sign-up': signUpRowsADay };

/**
 * Sets aside `rows` of today's writes, and one for this note itself. True if too few are left: then write nothing.
 * It keeps one number for the day, about nobody, and src/api/cleanup.ts deletes it afterwards.
 */
export async function isDayFull({ DB }: Env, rows: number, now = Date.now(), total: keyof typeof dayTotals = 'rows') {
  const day = Math.floor(now / 86_400_000);
  const kept = await DB.prepare('INSERT INTO tries (key, n, ends_at) VALUES (?1, ?2, ?3) ON CONFLICT (key) DO UPDATE SET n = n + ?2 WHERE n + ?2 <= ?4 RETURNING n')
    .bind(`${total} ${day}`, rows + 1, (day + 1) * 86_400_000, dayTotals[total]).first();
  return !kept;
}

/** The same question about those forms, but it only looks and never writes. */
export async function isFormDayFull({ DB }: Env, rows: number, now = Date.now(), total: 'forms' | 'sign-up' = 'forms') {
  const today = await DB.prepare('SELECT n FROM tries WHERE key = ?').bind(`${total} ${Math.floor(now / 86_400_000)}`).first<{ n: number }>();
  return Boolean(today && today.n + rows + 1 > dayTotals[total]);
}

/**
 * Counts one more try of a public form in the teacher area, or of asking for new lessons by email. True if this connection sent too many in this hour.
 * Once the day's rows are used up it counts nothing and lets every try through, so a flood can't keep teachers out. Without it,
 * links and codes are still too long to guess, a wrong one adds no rows, and links and requests have daily limits of their own.
 * Asking for new lessons and pausing them then stop at `isDayFull` or `isFormDayFull`: see new-lessons.ts.
 */
export async function isFormFlood(env: Env, form: string, who: string, anHour: number, now = Date.now(), total: 'forms' | 'sign-up' = 'forms') {
  // Looked at first, because the next step writes a row for each new connection. Added to last, so one connection past its limit can't use up the day.
  if (await isFormDayFull(env, 1, now, total)) return false;
  if (await isTooMany(env, form, who, anHour, 1, now)) return true;
  await isDayFull(env, 1, now, total);
  return false;
}
