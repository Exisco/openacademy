/**
 * Logging in, and what approvers do with accounts. Each route checks who is asking, because the database has no rules of its own.
 * Joining and drafts come later: see docs/CLOUDFLARE-MIGRATION.md.
 */
import type { ApprovalLists, SessionAnswer, Teacher } from '../teachers/backend/types';
import { createAuth, linkMinutes, teacherApi } from './auth';
import { canSendEmail, sendEmail } from './email';
import type { Env } from './worker';

/** Asking again sooner sends nothing, so nobody can fill a teacher's mailbox or use up our emails for the day. */
const secondsBetweenLinks = 60;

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
async function askForLink({ env, origin, waitUntil, body: { email } }: Call) {
  if (!isText(email)) return refuse(400);
  waitUntil(
    sendLink(env, origin, email.trim().toLowerCase()).catch((error: unknown) => console.error('A login link was not sent.', error instanceof Error ? error.message : '')),
  );
  return done();
}

async function sendLink(env: Env, origin: string, email: string) {
  const now = Date.now();
  await env.DB.prepare('DELETE FROM verification WHERE expiresAt < ?').bind(new Date(now).toISOString()).run();
  // A record here is one link that still works. Its value names the email.
  const person = await env.DB.prepare(
    `SELECT name FROM user WHERE email = ?1 AND NOT EXISTS (
      SELECT 1 FROM verification WHERE identifier LIKE 'magic-link:%' AND json_extract(value, '$.email') = ?1 AND createdAt > ?2)`,
  ).bind(email, new Date(now - secondsBetweenLinks * 1000).toISOString()).first<{ name: string }>();
  if (!person) return;
  let token = '';
  await createAuth(env, origin, (made) => (token = made)).api.signInMagicLink({ body: { email }, headers: new Headers() });
  await sendEmail(env, {
    to: email,
    subject: 'Log in to Lantern Academy',
    text: `Hello ${person.name},\n\nOpen this link to log in to Lantern Academy:\n${origin}/teachers/#enter-${token}\n\nIt works once, for ${linkMinutes} minutes. Please don't share it. If you didn't ask for this, you can ignore it.`,
  });
}

async function logIn({ env, auth, body: { token } }: Call) {
  if (!isText(token)) return refuse(400);
  // The visitor's headers aren't passed on, so their address and browser can't be stored with the login.
  const answer = await auth.api.magicLinkVerify({ query: { token }, headers: new Headers(), asResponse: true });
  // For a link that is used, old or made up, the library sends the visitor to an error page.
  if (!answer.ok) return refuse(answer.status < 500 ? 410 : 500);
  await env.DB.prepare('DELETE FROM session WHERE expiresAt < ?').bind(new Date().toISOString()).run();
  // Its text holds the login token, which no script should see.
  return new Response(null, { status: 204, headers: { 'Set-Cookie': answer.headers.get('Set-Cookie')! } });
}

async function logOut({ auth, request }: Call) {
  const { headers } = await auth.api.signOut({ headers: request.headers, returnHeaders: true });
  return new Response(null, { status: 204, headers });
}

async function listApprovals({ env: { DB } }: Call) {
  const { results } = await DB.prepare(
    'SELECT user.id AS uid, user.name, user.email, region, teaching_status AS teachingStatus, status FROM teachers JOIN user ON user.id = user_id ORDER BY user.name',
  ).all<Teacher>();
  return Response.json({ requests: [], invites: [], teachers: results } satisfies ApprovalLists);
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
  'POST login-links': askForLink,
  'POST login': logIn,
  'POST logout': logOut,
};
const forApprovers: Record<string, (call: Call, approver: Person) => Promise<Response>> = {
  'GET approvals': listApprovals,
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

export async function teacherArea(request: Request, env: Env, waitUntil: Call['waitUntil']): Promise<Response> {
  const { origin, pathname } = new URL(request.url);
  const route = `${request.method} ${pathname.slice(teacherApi.length)}`;
  // The teacher area opens when the owner adds both secrets. Previews of other branches have no database.
  if (!env.BETTER_AUTH_SECRET || !env.DB || !canSendEmail(env, origin)) return route === 'GET session' ? Response.json({ state: 'closed' } satisfies SessionAnswer) : refuse(404);

  const open = Object.hasOwn(forAnyone, route) && forAnyone[route];
  const approversOnly = Object.hasOwn(forApprovers, route) && forApprovers[route];
  if (!open && !approversOnly) return refuse(404);
  if (request.method !== 'GET' && request.headers.get('Origin') !== origin) return refuse(403);

  const call: Call = { env, request, origin, waitUntil, auth: createAuth(env, origin), body: await readBody(request) };
  if (open) return open(call);
  const { person } = await whoIs(call);
  if (!person) return refuse(401);
  if (!person.approver) return refuse(403);
  return (approversOnly as (typeof forApprovers)[string])(call, person);
}
