/**
 * Logging in, and what approvers do with accounts. Each route checks who is asking, because the database has no rules of its own.
 * Joining and drafts come later: see docs/CLOUDFLARE-MIGRATION.md.
 */
import { isAPIError } from 'better-auth/api';
import type { ApprovalLists, ResetLink, SessionAnswer, Teacher } from '../teachers/backend/types';
import { createAuth, teacherApi } from './auth';
import type { Env } from './worker';

/** An approver who hasn't answered by then won't, and the notice promises not to keep these. */
const resetRequestDays = 7;

type Person = { uid: string; name: string; email: string; approver: number; region: string | null; teachingStatus: Teacher['teachingStatus']; status: Teacher['status'] };

interface Call {
  env: Env;
  request: Request;
  auth: ReturnType<typeof createAuth>;
  body: Record<string, unknown>;
}

const done = () => new Response(null, { status: 204 });
const refuse = (status: number) => new Response(null, { status });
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

async function logIn({ env, auth, body: { email, password } }: Call) {
  if (!isText(email) || !isText(password)) return refuse(401);
  // The visitor's headers aren't passed on, so their address and browser can't be stored with the login.
  const answer = await auth.api.signInEmail({ body: { email, password }, asResponse: true });
  // Every cause looks the same, so this can't be used to find out who has an account.
  if (!answer.ok) return refuse(answer.status < 500 ? 401 : 500);
  await env.DB.prepare('DELETE FROM session WHERE expiresAt < ?').bind(new Date().toISOString()).run();
  // Its text holds the login token, which no script should see.
  return new Response(null, { status: 204, headers: { 'Set-Cookie': answer.headers.get('Set-Cookie')! } });
}

async function logOut({ auth, request }: Call) {
  const { headers } = await auth.api.signOut({ headers: request.headers, returnHeaders: true });
  return new Response(null, { status: 204, headers });
}

/** Answers the same for an unknown email. Approvers aren't listed: their links come from scripts/accounts.mjs. */
async function askForReset({ env, body: { email } }: Call) {
  if (!isText(email)) return refuse(400);
  await env.DB.prepare(
    `INSERT INTO reset_requests (user_id, asked_at)
    SELECT teachers.user_id, ? FROM teachers JOIN user ON user.id = teachers.user_id
    WHERE user.email = ? AND teachers.user_id NOT IN (SELECT user_id FROM approvers)
    ON CONFLICT (user_id) DO UPDATE SET asked_at = excluded.asked_at`,
  ).bind(Date.now(), email.trim().toLowerCase()).run();
  return done();
}

/** Works without a login: the link is the proof. Every place where the person was logged in is logged out. */
async function setPassword({ auth, body: { token, password } }: Call) {
  if (!isText(token) || !isText(password, 128) || password.length < 8) return refuse(400);
  try {
    await auth.api.resetPassword({ body: { token, newPassword: password } });
  } catch (error) {
    if (isAPIError(error) && error.statusCode < 500) return refuse(410);
    throw error;
  }
  return done();
}

async function listApprovals({ env: { DB } }: Call) {
  await DB.prepare('DELETE FROM reset_requests WHERE asked_at < ?').bind(Date.now() - resetRequestDays * 86_400_000).run();
  const [teachers, resets] = await DB.batch([
    DB.prepare('SELECT user.id AS uid, user.name, user.email, region, teaching_status AS teachingStatus, status FROM teachers JOIN user ON user.id = user_id ORDER BY user.name'),
    DB.prepare('SELECT user.id AS uid, user.name, user.email, asked_at AS askedAt FROM reset_requests JOIN user ON user.id = user_id ORDER BY asked_at'),
  ]);
  const lists = { requests: [], invites: [], teachers: teachers.results, resets: resets.results } as unknown as ApprovalLists;
  return Response.json(lists);
}

/** Only for a teacher who asked, so an approver can't quietly take over any account. */
async function makeResetLink({ env, request, body: { uid } }: Call) {
  if (!isText(uid)) return refuse(400);
  const teacher = await env.DB.prepare(
    'SELECT user.email FROM reset_requests JOIN user ON user.id = user_id WHERE user_id = ? AND user_id NOT IN (SELECT user_id FROM approvers)',
  ).bind(uid).first<{ email: string }>();
  if (!teacher) return refuse(404);
  await env.DB.prepare('DELETE FROM verification WHERE value = ?').bind(uid).run();
  let token = '';
  await createAuth(env, new URL(request.url).origin, (made) => (token = made)).api.requestPasswordReset({ body: { email: teacher.email } });
  const link: ResetLink = { token, expiresAt: Date.now() + 60 * 60 * 1000 };
  return Response.json(link);
}

/** The only change an approver can make to an account, and never to their own. */
async function setStatus({ env, body: { uid, status } }: Call, approver: Person) {
  if (!isText(uid) || (status !== 'active' && status !== 'suspended')) return refuse(400);
  if (uid === approver.uid) return refuse(403);
  const { meta } = await env.DB.prepare('UPDATE teachers SET status = ? WHERE user_id = ?').bind(status, uid).run();
  return meta.changes ? done() : refuse(404);
}

const forAnyone: Record<string, (call: Call) => Promise<Response>> = {
  'GET session': session,
  'POST login': logIn,
  'POST logout': logOut,
  'POST reset-requests': askForReset,
  'POST password': setPassword,
};
const forApprovers: Record<string, (call: Call, approver: Person) => Promise<Response>> = {
  'GET approvals': listApprovals,
  'POST reset-links': makeResetLink,
  'POST status': setStatus,
};

async function readBody(request: Request): Promise<Call['body']> {
  if (request.method === 'GET') return {};
  try {
    return Object(await request.json());
  } catch {
    return {};
  }
}

export async function teacherArea(request: Request, env: Env): Promise<Response> {
  const { origin, pathname } = new URL(request.url);
  const route = `${request.method} ${pathname.slice(teacherApi.length)}`;
  // The teacher area opens when the owner adds the secret. Previews of other branches have no database.
  if (!env.BETTER_AUTH_SECRET || !env.DB) return route === 'GET session' ? Response.json({ state: 'closed' } satisfies SessionAnswer) : refuse(404);

  const open = Object.hasOwn(forAnyone, route) && forAnyone[route];
  const approversOnly = Object.hasOwn(forApprovers, route) && forApprovers[route];
  if (!open && !approversOnly) return refuse(404);
  if (request.method !== 'GET' && request.headers.get('Origin') !== origin) return refuse(403);

  const call: Call = { env, request, auth: createAuth(env, origin), body: await readBody(request) };
  if (open) return open(call);
  const { person } = await whoIs(call);
  if (!person) return refuse(401);
  if (!person.approver) return refuse(403);
  return (approversOnly as (typeof forApprovers)[string])(call, person);
}
