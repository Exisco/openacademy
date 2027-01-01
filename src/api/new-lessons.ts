/**
 * Lets a parent ask for new lessons by email. We keep nothing until they open the link in the email that we send and confirm there:
 * what they asked for travels inside that link, signed so that nobody can change it. Then Resend keeps it (src/newsletter/resend.ts).
 */
import { siteAddress } from '../config/address';
import { lessonEmailsOpen } from '../config/contact';
import { siteLanguages, type SiteLanguage } from '../curriculum/levels';
import { confirmEmail, confirmHours } from '../newsletter/emails';
import { grades, resend } from '../newsletter/resend';
import { isPauseEnd } from '../newsletter/pause';
import { sendEmail } from './email';
import { readEmail } from './input';
import { giveBack, isDayFull, isFormDayFull, isFormFlood, isTooMany, isUsedUp, readShort, sourceOf } from './limits';
import type { Env } from './worker';

/** Not the domain of the weekly emails, where Resend counts clicks: it would see each confirm link. */
const sender = 'Mulat <lessons@mulat.ph>';
/** From one internet connection, which many homes can share. */
const triesAnHour = 20;
/** For one mailbox, so that a link can't be sent again and again to use up Resend's requests. Low, because someone can have many mailboxes. */
const confirmsADay = 5;
/** The same, but it also counts the tries that failed. Low only for an hour, so that a parent can usually try again soon after Resend was down. */
const confirmTriesAnHour = 10;
/** The same for a day, so that a link can't be sent all day to use up the database's daily writes. A parent who fails this often must wait until midnight UTC. */
const confirmTriesADay = 30;
/** For one connection, so that nobody can use up everyone's emails alone. */
const emailsFromOneADay = 30;
/** To one address, so that nobody can fill a stranger's mailbox. */
const emailsToOneADay = 3;
/** For one parent, so that nobody can press the buttons again and again to use up Resend's requests. */
const pausesADay = 10;
/** To everyone together. Resend's free plan sends 100 a day, and the rest is for teachers' login links. */
const emailsADay = 80;

export interface Wish { email: string; grades: string[] }

const text = new TextEncoder();
const toText = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const toBytes = (words: string) => Uint8Array.from(atob(words.replaceAll('-', '+').replaceAll('_', '/')), (character) => character.charCodeAt(0));
/** Made from Resend's key, so there is no other secret to keep. A new key makes links that wait for an answer stop working. */
const signingKey = (secret: string) => crypto.subtle.importKey('raw', text.encode(`new lessons by email ${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

export async function sealWish({ email, grades }: Wish, secret: string, now = Date.now()) {
  const wish = text.encode(JSON.stringify([email, grades, now + confirmHours * 3_600_000]));
  return `${toText(wish)}.${toText(new Uint8Array(await crypto.subtle.sign('HMAC', await signingKey(secret), wish)))}`;
}

/** Null for a link that is too old, or that we didn't make. */
export async function openWish(token: unknown, secret: string, now = Date.now()): Promise<Wish | null> {
  if (typeof token !== 'string' || !/^[\w-]{1,2000}\.[\w-]{43}$/.test(token)) return null;
  try {
    const [wish, mark] = token.split('.').map(toBytes);
    if (!(await crypto.subtle.verify('HMAC', await signingKey(secret), mark, wish))) return null;
    const [email, grades, ends] = JSON.parse(new TextDecoder().decode(wish)) as [string, string[], number];
    return ends > now ? { email, grades } : null;
  } catch {
    return null;
  }
}

function readWish({ email, grades: wanted }: Record<string, unknown>): Wish | null {
  const address = readEmail(email);
  if (!address || !Array.isArray(wanted) || wanted.length > grades.length) return null;
  const chosen = grades.filter(({ id }) => wanted.includes(id)).map(({ id }) => id);
  return chosen.length && chosen.length === wanted.length ? { email: address, grades: chosen } : null;
}

/** ana+school@example.com goes to the mailbox of ana@example.com. Gmail also ignores dots, and has two names. */
function mailboxOf(email: string) {
  const [name, domain] = email.replace(/\+[^@]*/, '').split('@');
  return /^(gmail|googlemail)\.com$/.test(domain) ? `${name.replaceAll('.', '')}@gmail.com` : `${name}@${domain}`;
}

/** `POST /api/subscription-requests`: emails the link, so 202. The status says only what the visitor can do about it, and never if an address is on the list. */
async function addRequest(env: Env, secret: string, source: string, body: Record<string, unknown>): Promise<number> {
  const wish = readWish(body);
  if (!wish || !(siteLanguages as readonly unknown[]).includes(body.language)) return 400;
  const language = body.language as SiteLanguage;
  const now = Date.now();
  const limits: [what: string, who: string, most: number, status: number][] = [
    ['new lessons from', source, emailsFromOneADay, 503],
    ['new lessons to', mailboxOf(wish.email), emailsToOneADay, 202],
    ['new lessons', 'everyone', emailsADay, 503],
  ];
  // Only looked at before anything is written, so that requests past a limit can't use up the day's rows for every parent.
  for (const [what, who, most, status] of limits) if (await isUsedUp(env, what, who, most, 24, now)) return status;
  if (await isFormFlood(env, 'new lessons from', source, triesAnHour, now, 'sign-up')) return 429;
  // So a flood from many connections can't use up the database's daily writes. What follows writes up to 6 rows.
  if (await isDayFull(env, 6, now, 'sign-up')) return 503;
  const counted: typeof limits = [];
  let sent = false;
  try {
    for (const limit of limits) {
      const [what, who, most, status] = limit;
      if (await isTooMany(env, what, who, most, 24, now)) return status;
      counted.push(limit);
    }
    const names = grades.filter(({ id }) => wish.grades.includes(id)).map(({ name }) => name);
    const page = `${siteAddress}${language === 'en' ? '' : `/${language}`}/new-lessons/`;
    await sendEmail({ ...env, EMAIL_FROM: sender }, { to: wish.email, ...confirmEmail(language, names, `${page}#confirm-${await sealWish(wish, secret)}`) });
    sent = true;
    return 202;
  } finally {
    // Only an email that went out counts. Otherwise a parent could reach the limit, and be told to check their inbox, without one.
    if (!sent) for (const [what, who] of counted) await giveBack(env, what, who, 24, now);
  }
}

/** `POST /api/subscriptions`: the page sends it when the parent presses the button. Opening the link is only a visit, so a mail app that checks links confirms nobody. */
async function addSubscription(env: Env, secret: string, _: string, body: Record<string, unknown>): Promise<number> {
  const wish = await openWish(body.token, secret);
  if (!wish) return 410;
  const now = Date.now();
  // Needs no total for the day: only a link that we sent gets this far, and `emailsADay` and `confirmTriesADay` keep those few.
  // The limits for a day are looked at before anything is written, so that tries past them don't add to the hour's row.
  // They answer 423, not 503, because they are about this mailbox and not about how many parents signed up.
  if (await isUsedUp(env, 'new lessons confirm tries', mailboxOf(wish.email), confirmTriesADay, 24, now)) return 423;
  if (await isUsedUp(env, 'new lessons confirmed', mailboxOf(wish.email), confirmsADay, 24, now)) return 423;
  if (await isTooMany(env, 'new lessons confirm tries', mailboxOf(wish.email), confirmTriesAnHour, 1, now)) return 429;
  if (await isTooMany(env, 'new lessons confirm tries', mailboxOf(wish.email), confirmTriesADay, 24, now)) return 423;
  if (await isTooMany(env, 'new lessons confirmed', mailboxOf(wish.email), confirmsADay, 24, now)) return 423;
  try {
    await resend(secret).subscribe(wish.email, wish.grades);
  } catch (error) {
    // Only a confirm that worked counts here. Otherwise a few failures while Resend is down would shut a parent out for the day.
    await giveBack(env, 'new lessons confirmed', mailboxOf(wish.email), 24, now);
    throw error;
  }
  return 201;
}

/** Makes this change for the parent whose link it is, and answers `done` or why it can't. The link works for as long as they are on the list. */
async function changePause(env: Env, secret: string, source: string, { link }: Record<string, unknown>, done: number, change: (service: ReturnType<typeof resend>, id: string) => Promise<void>): Promise<number> {
  if (typeof link !== 'string' || !/^[\w-]{1,64}\.[0-9a-f]{32}$/.test(link)) return 410;
  const now = Date.now();
  // Only looked at, and before anything is written, so that a link past its own limit can't use up the sign-up's rows or Resend's requests.
  // So for the rest of that day this 423 comes before the 410 and 409 below, also for a parent who has stopped all emails since.
  if (await isUsedUp(env, 'pauses of', link.split('.')[0], pausesADay, 24, now)) return 423;
  if (await isFormFlood(env, 'pauses from', source, triesAnHour, now, 'sign-up')) return 429;
  // Before Resend is asked, so that made-up links can't use up its requests. Only looked at, so that they don't use up the sign-up's rows either.
  if (await isFormDayFull(env, 2, now, 'sign-up')) return 503;
  const service = resend(secret);
  const owner = await service.ownerOf(link);
  if (!owner) return 410;
  // They stopped all emails, so none would come. Only signing up again changes that.
  if (owner.unsubscribed) return 409;
  // What follows writes up to 2 rows.
  if (await isDayFull(env, 2, now, 'sign-up')) return 503;
  if (await isTooMany(env, 'pauses of', owner.id, pausesADay, 24, now)) return 423;
  try {
    await change(service, owner.id);
  } catch (error) {
    // Only a change that worked counts, as in `addSubscription`.
    await giveBack(env, 'pauses of', owner.id, 24, now);
    throw error;
  }
  return done;
}

/** `POST /api/pauses`: no emails until that date. Choosing another date later replaces it. */
async function addPause(env: Env, secret: string, source: string, body: Record<string, unknown>): Promise<number> {
  const { until } = body;
  if (!isPauseEnd(until)) return 400;
  return changePause(env, secret, source, body, 201, (service, id) => service.pause(id, until));
}

/** `DELETE /api/pauses`: starts the emails again now. The link is in the body, because addresses end up in logs. */
async function endPause(env: Env, secret: string, source: string, body: Record<string, unknown>): Promise<number> {
  return changePause(env, secret, source, body, 204, async (service, id) => {
    const { segment, paused } = await service.places();
    await service.resume(id, segment, paused);
  });
}

/** Each has its own limits, so parents can still confirm on a connection that has used up its requests. */
const addresses: Record<string, Record<string, typeof addRequest>> = {
  '/api/subscription-requests': { POST: addRequest },
  '/api/subscriptions': { POST: addSubscription },
  '/api/pauses': { POST: addPause, DELETE: endPause },
};

export async function newLessons(request: Request, env: Env, open = lessonEmailsOpen): Promise<number> {
  const { origin, pathname } = new URL(request.url);
  const methods = Object.hasOwn(addresses, pathname) && addresses[pathname];
  const secret = env.RESEND_API_KEY;
  // Closed until the owner has filled in src/config/contact.ts and added Resend's key. Previews of other branches have no database.
  if (!open || !secret || !env.DB || !methods) return 404;
  if (!Object.hasOwn(methods, request.method)) return 405;
  if (request.headers.get('Origin') !== origin) return 403;
  let body: Record<string, unknown>;
  try {
    const sent = await readShort(request);
    if (sent === null) return 413;
    body = Object(JSON.parse(sent));
  } catch {
    return 400;
  }
  // The limits need a secret, and this one is always here. Without the teacher area's, the site can still send these emails.
  const counting = { ...env, BETTER_AUTH_SECRET: secret };
  try {
    return await methods[request.method](counting, secret, sourceOf(request), body);
  } catch (error) {
    // Holds no address: see `Refused` and sendEmail.
    console.error('New lessons by email:', error instanceof Error ? error.message : '');
    return 502;
  }
}
