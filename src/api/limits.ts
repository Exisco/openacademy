/** Slows down floods of requests, codes and logins, without keeping anyone's internet address. */
import type { Env } from './worker';

/**
 * Counts one more try. True if `who` already did `what` `most` times in this hour or day.
 * One statement, so tries at the same moment all count. Past the limit it writes nothing, so a flood can't use up the database's daily writes.
 */
export async function isTooMany({ DB, BETTER_AUTH_SECRET }: Pick<Env, 'DB' | 'BETTER_AUTH_SECRET'>, what: string, who: string, most: number, hours: number, now = Date.now()) {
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
