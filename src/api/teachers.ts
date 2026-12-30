/** Logging in, teachers' drafts, and what approvers do with accounts. Each route checks who is asking, because the database has no rules of its own. */
import { plannedLessons } from '../curriculum/catalogue';
import { findProblems } from '../lessons/checks';
import { aiUses, longestPart, parts, type LessonParts } from '../lessons/format';
import { inviteDays, newCode, roles, teachingStatuses, type ApprovalLists, type Draft, type Invite, type SavedDraft, type SessionAnswer, type Teacher, type WaitingRequest } from '../teachers/backend/types';
import { createAuth, linkMinutes, teacherApi } from './auth';
import { canSendEmail, sendEmail } from './email';
import { isDayFull, isFormDayFull, isFormFlood, isTooMany, isUsedUp, longestBody, readShort, sourceOf, startWait } from './limits';
import type { Env } from './worker';

/** Asking again sooner sends nothing, so nobody can fill a teacher's mailbox or use up our emails for the day. */
const secondsBetweenLinks = 60;
/**
 * To everyone from one connection, to one person from one connection, and to one person. So a stranger on one other connection can't use up a
 * teacher's links for the day, but one with three can, and someone on the teacher's own network needs only that one: see "Open the teacher area"
 * in docs/MAINTAINING.md. The first is shared between colleagues, so it is high, but below the 100 emails a day of Resend's free plan.
 */
const linksADay = { fromHere: 80, personFromHere: 10, person: 30 };
/** From everyone together. More than approvers can read, so most would be fake. */
const requestsADay = 200;
/** From one internet connection, which a whole school can share. */
const triesAnHour: Record<string, number> = { 'POST requests': 30, 'POST join': 60, 'POST login-links': 60, 'POST login': 60 };

type Person = { uid: string; name: string; email: string; approver: number; region: string | null; teachingStatus: Teacher['teachingStatus']; status: Teacher['status'] };

interface Call {
  env: Env;
  request: Request;
  origin: string;
  /** Finishes work after the answer is sent. */
  waitUntil: (work: Promise<unknown>) => void;
  auth: ReturnType<typeof createAuth>;
  body: Record<string, unknown>;
}

const done = () => new Response(null, { status: 204 });
const refuse = (status: number) => new Response(null, { status });
/** Null unless it's text of the right length once the spaces around it are gone. */
const tidy = (value: unknown, longest: number) => (typeof value === 'string' && value.length <= longest && value.trim()) || null;
/** For a name or an email, which go into messages we send. */
const oneLine = (value: unknown, longest: number) => {
  const text = tidy(value, longest);
  return text && !/\p{Cc}/u.test(text) ? text : null;
};
const readEmail = (value: unknown) => {
  const email = oneLine(value, 200)?.toLowerCase();
  return email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : null;
};
const isOneOf = <T extends string>(allowed: readonly T[], value: unknown): value is T => (allowed as readonly unknown[]).includes(value);
const isText = (value: unknown, longest = 200): value is string => typeof value === 'string' && value.length > 0 && value.length <= longest;

/** Who is logged in, read from the database each time, so pausing someone works at once. */
async function whoIs({ env, request, auth }: Call, keepGoing = false) {
  const { response, headers } = await auth.api.getSession({ headers: request.headers, query: { disableRefresh: !keepGoing }, returnHeaders: true });
  const person = response && (await env.DB.prepare(
    `SELECT user.id AS uid, user.name, user.email, approvers.user_id IS NOT NULL AS approver,
      teachers.region, teachers.teaching_status AS teachingStatus, teachers.status
    FROM user LEFT JOIN approvers ON approvers.user_id = user.id LEFT JOIN teachers ON teachers.user_id = user.id
    WHERE user.id = ?`,
  ).bind(response.user.id).first<Person>());
  return { person, headers };
}

async function session(call: Call) {
  // The headers keep the cookie going for someone who comes back often, and remove one that has run out.
  const { person, headers } = await whoIs(call, true);
  const answer = (session: SessionAnswer) => Response.json(session, { headers });
  if (!person) return answer({ state: 'signed-out' });
  const { approver, uid, name, email, region, teachingStatus, status } = person;
  if (approver) return answer({ state: 'approver', email });
  if (region === null) return answer({ state: 'needs-invite', email });
  return answer({ state: 'signed-in', teacher: { uid, name, email, region, teachingStatus, status } });
}

/** Answers the same, and as fast, for an unknown email, so this can't be used to find out who has an account. */
async function askForLink({ env, request, origin, waitUntil, body: { email } }: Call) {
  if (!isText(email)) return refuse(400);
  waitUntil(
    sendLink(env, origin, email.trim().toLowerCase(), sourceOf(request)).catch((error: unknown) => console.error('A login link was not sent.', error instanceof Error ? error.message : '')),
  );
  return done();
}

/** The email must belong to an account. */
async function makeLoginToken(env: Env, origin: string, email: string) {
  let token = '';
  await createAuth(env, origin, (made) => (token = made)).api.signInMagicLink({ body: { email }, headers: new Headers() });
  return token;
}

async function sendLink(env: Env, origin: string, email: string, source: string) {
  const person = await env.DB.prepare('SELECT name FROM user WHERE email = ?').bind(email).first<{ name: string }>();
  // Apart, so that what was asked for before someone joined doesn't use up their links. Their limits start again when they join, so for the rest of
  // that day the first limit could tell someone who used them up before that they joined, and we accept it: see docs/MAINTAINING.md.
  const who = person ? email : `no account ${email}`;
  const limits = [['links from here', source, linksADay.fromHere], ['links to them from here', `${who} ${source}`, linksADay.personFromHere], ['links', who, linksADay.person]] as const;
  // Only looked at before the wait starts, so that someone past their limit can't keep it going for the teacher.
  for (const [what, whose, most] of limits) if (await isUsedUp(env, what, whose, most, 24)) return;
  // An unknown email counts just like a real one. Otherwise someone could tell from the first limit, which people share, who has an account.
  // It writes up to 4 rows, so it stops when the day's rows for forms are used up. Until midnight UTC that limit could then tell, and we accept it.
  if (!person && (await isFormDayFull(env, 4))) return;
  if (!(await startWait(env, 'link', email, secondsBetweenLinks))) return;
  // Set aside only now, so asking again during the wait doesn't use up the day's rows.
  if (!person && (await isDayFull(env, 4, Date.now(), 'forms'))) return;
  // Counted only once the wait has started, so a flood from many connections can't use up the database's daily writes.
  // Checked again, because links to several people can be asked for at the same moment.
  for (const [what, whose, most] of limits) if (await isTooMany(env, what, whose, most, 24)) return;
  if (!person) return;
  const token = await makeLoginToken(env, origin, email);
  await sendEmail(env, {
    to: email,
    subject: 'Log in to Mulat',
    text: `Hello ${person.name},\n\nOpen this link to log in to Mulat:\n${origin}/teachers/#enter-${token}\n\nIt works once, for ${linkMinutes} minutes. Please don't share it. If you didn't ask for this, you can ignore it.`,
  });
}

async function logIn({ auth, body: { token } }: Call) {
  return isText(token) ? useLoginToken(auth, token) : refuse(400);
}

async function useLoginToken(auth: Call['auth'], token: string) {
  // The visitor's headers aren't passed on, so their address and browser can't be stored with the login.
  const answer = await auth.api.magicLinkVerify({ query: { token }, headers: new Headers(), asResponse: true });
  // For a link that is used, old or made up, the library sends the visitor to an error page.
  if (!answer.ok) return refuse(answer.status < 500 ? 410 : 500);
  // Its text holds the login token, which no script should see.
  return new Response(null, { status: 204, headers: { 'Set-Cookie': answer.headers.get('Set-Cookie')! } });
}

/** Asking gives no access to anything. */
async function askToJoin({ env, body }: Call) {
  const name = oneLine(body.name, 100);
  const email = readEmail(body.email);
  const interests = tidy(body.interests, 500);
  if (!name || !email || !interests || !isOneOf(roles, body.role)) return refuse(400);
  if (await isTooMany(env, 'requests', 'everyone', requestsADay, 24)) return refuse(503);
  await env.DB.prepare('INSERT INTO requests (id, name, email, role, interests, asked_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(crypto.randomUUID(), name, email, body.role, interests, Date.now()).run();
  return done();
}

/** The only way to get an account. A code that is wrong, used, old or someone else's gets one answer, so this can't be used to test codes. */
async function join({ env, origin, auth, body }: Call) {
  const { DB } = env;
  const name = oneLine(body.name, 100);
  const email = readEmail(body.email);
  const region = oneLine(body.region, 100);
  const { code, teachingStatus } = body;
  if (!name || !email || !region || !isText(code) || !isOneOf(teachingStatuses, teachingStatus)) return refuse(400);

  const now = Date.now();
  const invite = await DB.prepare(
    `SELECT user.id AS uid, EXISTS (SELECT 1 FROM teachers WHERE user_id = user.id UNION SELECT 1 FROM approvers WHERE user_id = user.id) AS joined
    FROM invites LEFT JOIN user USING (email) WHERE code = ? AND email = ? AND used_by IS NULL AND expires_at > ?`,
  ).bind(code, email, now).first<{ uid: string | null; joined: number }>();
  if (!invite) return refuse(410);
  // Approvers see the codes they make, so a code must never log anyone in to an account that is in use.
  if (invite.joined) return refuse(409);

  const uid = invite.uid ?? crypto.randomUUID();
  const today = new Date(now).toISOString();
  // All or nothing. The code is checked again, because two people can send it at the same moment.
  const [, used] = await DB.batch([
    DB.prepare(
      `INSERT INTO user (id, name, email, createdAt, updatedAt) SELECT ?1, ?2, email, ?3, ?3 FROM invites WHERE code = ?4 AND email = ?5 AND used_by IS NULL
      ON CONFLICT (id) DO UPDATE SET name = excluded.name`,
    ).bind(uid, name, today, code, email),
    DB.prepare('UPDATE invites SET used_by = ?, used_at = ? WHERE code = ? AND email = ? AND used_by IS NULL').bind(uid, now, code, email),
    DB.prepare(
      `INSERT INTO teachers (user_id, region, teaching_status, invite_code, accepted_terms_at) SELECT used_by, ?, ?, code, ? FROM invites WHERE code = ? AND used_by = ?
      ON CONFLICT DO NOTHING`,
    ).bind(region, teachingStatus, now, code, uid),
  ]);
  if (!used.meta.changes) return refuse(410);
  return useLoginToken(auth, await makeLoginToken(env, origin, email));
}

async function logOut({ auth, request }: Call) {
  const { headers } = await auth.api.signOut({ headers: request.headers, returnHeaders: true });
  return new Response(null, { status: 204, headers });
}

async function listApprovals({ env: { DB } }: Call) {
  const [requests, invites, teachers] = await DB.batch([
    DB.prepare('SELECT id, name, email, role, interests, asked_at AS askedAt FROM requests ORDER BY asked_at'),
    DB.prepare('SELECT code, name, email, expires_at AS expiresAt FROM invites WHERE used_by IS NULL ORDER BY expires_at'),
    DB.prepare('SELECT user.id AS uid, user.name, user.email, region, teaching_status AS teachingStatus, status FROM teachers JOIN user ON user.id = user_id ORDER BY user.name'),
  ]);
  return Response.json({ requests: requests.results as WaitingRequest[], invites: invites.results as Invite[], teachers: teachers.results as Teacher[] } satisfies ApprovalLists);
}

async function approve({ env: { DB }, body: { id } }: Call) {
  if (!isText(id)) return refuse(400);
  const theirs = 'email = (SELECT email FROM requests WHERE id = ?)';
  // Together, so two approvers can't both answer. Someone who asked twice ends up with one code, and no request left to approve by mistake.
  const [, made] = await DB.batch([
    DB.prepare(`DELETE FROM invites WHERE used_by IS NULL AND ${theirs}`).bind(id),
    DB.prepare('INSERT INTO invites (code, name, email, expires_at) SELECT ?, name, email, ? FROM requests WHERE id = ?').bind(newCode(), Date.now() + inviteDays * 86_400_000, id),
    DB.prepare(`DELETE FROM requests WHERE ${theirs}`).bind(id),
  ]);
  return made.meta.changes ? done() : refuse(404);
}

async function decline({ env, body: { id } }: Call) {
  if (!isText(id)) return refuse(400);
  await env.DB.prepare('DELETE FROM requests WHERE id = ?').bind(id).run();
  return done();
}

async function cancelCode({ env, body: { code } }: Call) {
  if (!isText(code)) return refuse(400);
  await env.DB.prepare('DELETE FROM invites WHERE code = ? AND used_by IS NULL').bind(code).run();
  return done();
}

/** The only change an approver can make to an account, and never to their own. */
async function setStatus({ env, body: { uid, status } }: Call, approver: Person) {
  if (!isText(uid) || (status !== 'active' && status !== 'suspended')) return refuse(400);
  if (uid === approver.uid) return refuse(403);
  const { meta } = await env.DB.prepare('UPDATE teachers SET status = ? WHERE user_id = ?').bind(status, uid).run();
  return meta.changes ? done() : refuse(404);
}

async function listDrafts({ env }: Call, { uid }: Person) {
  const { results } = await env.DB.prepare(
    'SELECT plan_id AS planId, status, minutes, materials, ai_use AS aiUse, parts, saved_by AS savedBy, note FROM drafts WHERE user_id = ?',
  ).bind(uid).all<Omit<SavedDraft, 'parts'> & { parts: string }>();
  return Response.json(results.map((draft) => ({ ...draft, parts: JSON.parse(draft.parts) as LessonParts })) satisfies SavedDraft[]);
}

/** Null unless each part is there and is text that fits. Anything else in it is dropped. */
function readParts(value: unknown): LessonParts | null {
  const given = Object(value) as Record<string, unknown>;
  const read = parts.map(({ key }) => [key, given[key]] as const);
  return read.every(([, text]) => typeof text === 'string' && text.length <= longestPart) ? (Object.fromEntries(read) as LessonParts) : null;
}

/** Saves and sends for review. The draft is always the teacher's own, because its owner comes from the login. */
async function saveDraft({ env: { DB }, body }: Call, { uid, status: account }: Person) {
  if (account !== 'active') return refuse(403);
  const { planId, status, minutes, materials, aiUse, savedBy, openedFrom = null } = body;
  const text = readParts(body.parts);
  if (!text || !plannedLessons.some(({ id }) => id === planId) || !isOneOf(['draft', 'submitted'] satisfies Draft['status'][], status) || !isOneOf(aiUses, aiUse)) return refuse(400);
  if (typeof minutes !== 'number' || typeof materials !== 'string' || materials.length > 200 || !isText(savedBy) || (openedFrom !== null && !isText(openedFrom))) return refuse(400);
  if (status === 'submitted' && findProblems({ minutes, materials, parts: text }).length) return refuse(400);

  // One statement, so a save that arrives while the lesson is being sent can't unlock it.
  // A page may save again over its own work, even if it never heard that the last save arrived.
  const saved = await DB.prepare(
    `INSERT INTO drafts (user_id, plan_id, status, minutes, materials, ai_use, parts, saved_by, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
    ON CONFLICT DO UPDATE SET status = ?3, minutes = ?4, materials = ?5, ai_use = ?6, parts = ?7, saved_by = ?8, updated_at = ?9
      WHERE status = 'draft' AND saved_by IN (?8, ?10)
    RETURNING 1`,
  ).bind(uid, planId, status, minutes, materials, aiUse, JSON.stringify(text), savedBy, Date.now(), openedFrom).first();
  if (saved) return done();
  const now = await DB.prepare('SELECT status FROM drafts WHERE user_id = ? AND plan_id = ?').bind(uid, planId).first<Pick<Draft, 'status'>>();
  return refuse(now?.status === 'submitted' ? 423 : 409);
}

const forAnyone: Record<string, (call: Call) => Promise<Response>> = {
  'GET session': session,
  'POST login-links': askForLink,
  'POST login': logIn,
  'POST logout': logOut,
  'POST requests': askToJoin,
  'POST join': join,
};
type ForPeople = Record<string, (call: Call, person: Person) => Promise<Response>>;
const forTeachers: ForPeople = {
  'GET drafts': listDrafts,
  'POST drafts': saveDraft,
};
const forApprovers: ForPeople = {
  'GET approvals': listApprovals,
  'POST approve': approve,
  'POST decline': decline,
  'POST cancel-code': cancelCode,
  'POST status': setStatus,
};

/** In bytes. A character takes up to three. */
const longestDraft = parts.length * longestPart * 3 + longestBody;

/** Null if it is too long. */
async function readBody(request: Request, longest: number): Promise<Call['body'] | null> {
  if (request.method === 'GET') return {};
  try {
    const text = await readShort(request, longest);
    return text === null ? null : Object(JSON.parse(text));
  } catch {
    return {};
  }
}

export async function teacherArea(request: Request, env: Env, waitUntil: Call['waitUntil']): Promise<Response> {
  const { origin, pathname } = new URL(request.url);
  const route = `${request.method} ${pathname.slice(teacherApi.length)}`;
  // The teacher area opens when the owner adds both secrets. Previews of other branches have no database.
  if (!env.BETTER_AUTH_SECRET || !env.DB || !canSendEmail(env, origin)) return route === 'GET session' ? Response.json({ state: 'closed' } satisfies SessionAnswer) : refuse(404);

  const open = Object.hasOwn(forAnyone, route) && forAnyone[route];
  const teachersOnly = Object.hasOwn(forTeachers, route) && forTeachers[route];
  const approversOnly = Object.hasOwn(forApprovers, route) && forApprovers[route];
  if (!open && !teachersOnly && !approversOnly) return refuse(404);
  if (request.method !== 'GET' && request.headers.get('Origin') !== origin) return refuse(403);

  if (route in triesAnHour && (await isFormFlood(env, route, sourceOf(request), triesAnHour[route]))) return refuse(429);

  const body = await readBody(request, route === 'POST drafts' ? longestDraft : longestBody);
  if (!body) return refuse(413);
  const call: Call = { env, request, origin, waitUntil, auth: createAuth(env, origin), body };
  if (open) return open(call);
  const { person } = await whoIs(call);
  if (!person) return refuse(401);
  if (teachersOnly && person.region !== null) return teachersOnly(call, person);
  if (approversOnly && person.approver) return approversOnly(call, person);
  return refuse(403);
}
