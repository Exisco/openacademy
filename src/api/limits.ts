/** Slows down floods of counts, requests, codes and logins, without keeping anyone's internet address. */
import type { Env } from './worker';

/**
 * Counts one more try. True if `who` already did `what` `most` times in this hour or day.
 * One statement, so tries at the same moment all count. Past the limit it writes nothing, so a flood can't use up the database's daily writes.
 */
export async function isTooMany({ DB, BETTER_AUTH_SECRET }: Env, what: string, who: string, most: number, hours: number, now = Date.now()) {
  const length = hours * 3_600_000;
  const turn = Math.floor(now / length);
  const text = new TextEncoder();
  const secret = await crypto.subtle.importKey('raw', text.encode(BETTER_AUTH_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  // The hour or day is part of it, so the same person's rows can't be matched with each other.
  const mixed = new Uint8Array(await crypto.subtle.sign('HMAC', secret, text.encode(JSON.stringify([what, who, hours, turn]))));
  const key = [...mixed].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  const counted = await DB.prepare('INSERT INTO tries (key, n, ends_at) VALUES (?, 1, ?) ON CONFLICT (key) DO UPDATE SET n = n + 1 WHERE n < ? RETURNING n')
    .bind(key, (turn + 1) * length, most).first();
  return !counted;
}

/** The internet connection a request comes from. A school or a phone network can share one between many people, so limits on it must be generous. */
export function sourceOf(request: Request) {
  const address = request.headers.get('CF-Connecting-IP') ?? '';
  if (!address.includes(':')) return address;
  // One home gets a whole block of new-style addresses, and could use a new one for each try. The block is the first four groups.
  const [start, end] = address.toLowerCase().split('::');
  const groups = start ? start.split(':') : [];
  if (end !== undefined) groups.push(...Array<string>(Math.max(0, 8 - groups.length - (end ? end.split(':').length : 0))).fill('0'), ...(end ? end.split(':') : []));
  return groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, '')).join(':');
}

/** More bytes than any count or exam needs. */
const longestBody = 5000;

/** The body as text, or null if it is too long. It stops reading there, so a huge one can't fill the server's memory. */
export async function readShort(request: Request) {
  const parts = new TextDecoder();
  let text = '';
  let size = 0;
  // Leaving the loop early also stops the sender.
  for await (const part of (request.body ?? []) as AsyncIterable<Uint8Array>) {
    size += part.length;
    if (size > longestBody) return null;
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
 * How many rows the public addresses may write in a day, all together. The free plan stops the whole database after 100,000,
 * until midnight UTC, so this leaves the rest for teachers and the daily cleanup. Raise it on a paid plan.
 */
export const rowsADay = 80_000;

/**
 * Sets aside `rows` of today's writes, and one for this note itself. True if too few are left: then write nothing.
 * It keeps one number for the day, about nobody, and src/api/cleanup.ts deletes it afterwards.
 */
export async function isDayFull({ DB }: Env, rows: number, now = Date.now()) {
  const day = Math.floor(now / 86_400_000);
  const kept = await DB.prepare('INSERT INTO tries (key, n, ends_at) VALUES (?1, ?2, ?3) ON CONFLICT (key) DO UPDATE SET n = n + ?2 WHERE n + ?2 <= ?4 RETURNING n')
    .bind(`rows ${day}`, rows + 1, (day + 1) * 86_400_000, rowsADay).first();
  return !kept;
}
