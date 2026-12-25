/** Runs the teacher accounts with Cloudflare's own server and a new, empty database on this computer. */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getMigrations } from 'better-auth/db/migration';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { getPlatformProxy, unstable_startWorker } from 'wrangler';
import { createAuth } from '../../src/api/auth';
import { teacherArea } from '../../src/api/teachers';
import type { Env } from '../../src/api/worker';

const state = mkdtempSync(join(tmpdir(), 'openacademy-'));
const secret = 'only-for-tests-only-for-tests-only-for-tests';
const start = (persist: string, bindings = {}) => unstable_startWorker({ config: 'wrangler.jsonc', bindings, dev: { server: { port: 0 }, inspector: false, logLevel: 'error', persist } });
let server: Awaited<ReturnType<typeof start>>;
let database: Awaited<ReturnType<typeof getPlatformProxy<Pick<Env, 'DB'>>>>;
let site: URL;
beforeAll(async () => {
  execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'openacademy', '--local', '--persist-to', state], { stdio: 'pipe' });
  server = await start(state, { BETTER_AUTH_SECRET: { type: 'secret_text', value: secret } });
  site = await server.url;
  database = await getPlatformProxy({ configPath: 'wrangler.jsonc', persist: { path: join(state, 'v3') } });
}, 60_000);
afterAll(async () => {
  await server?.dispose();
  await database?.dispose();
  rmSync(state, { recursive: true, force: true });
});

const sql = async (query: string, ...values: unknown[]) => (await database.env.DB.prepare(query).bind(...values).all()).results;
const count = async (table: string) => (await sql(`SELECT count(*) AS n FROM ${table}`))[0].n;

/** Until people can join on the site (story 5.3), tests put them straight into the database. */
async function addPerson(uid: string, as: 'teacher' | 'approver' | 'nothing') {
  const now = new Date().toISOString();
  await sql('INSERT INTO user (id, name, email, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)', uid, uid, `${uid}@example.com`, now, now);
  if (as === 'approver') await sql('INSERT INTO approvers VALUES (?)', uid);
  if (as === 'teacher') await sql("INSERT INTO teachers VALUES (?, 'NCR – National Capital Region', 'public', 'active', ?, 0)", uid, uid);
}
beforeEach(async () => {
  for (const table of ['verification', 'user']) await sql(`DELETE FROM ${table}`);
  await addPerson('ana', 'teacher');
  await addPerson('cora', 'teacher');
  await addPerson('ian', 'approver');
  await addPerson('dan', 'nothing');
});

/**
 * Asks for login links with the same code and database, but run here, so the emails can be caught instead of sent.
 * Returns the answer and what would have reached Resend.
 */
async function ask(...emails: unknown[]) {
  const sent: { url: string; headers: Record<string, string>; body: { from: string; to: string[]; subject: string; text: string } }[] = [];
  const later: Promise<unknown>[] = [];
  vi.stubGlobal('fetch', async (url: string, { headers, body }: { headers: Record<string, string>; body: string }) => {
    sent.push({ url, headers, body: JSON.parse(body) });
    return new Response(null, { status: 200 });
  });
  const env = { ...database.env, BETTER_AUTH_SECRET: secret, RESEND_API_KEY: 'test-key', EMAIL_FROM: 'Lantern Academy <hello@example.org>' } as Env;
  const answers = [];
  for (const email of emails) {
    const request = new Request('https://example.org/api/teachers/login-links', { method: 'POST', headers: { Origin: 'https://example.org' }, body: JSON.stringify({ email }) });
    const answer = await teacherArea(request, env, (work) => void later.push(work));
    answers.push([answer.status, await answer.text()]);
    await Promise.all(later);
  }
  vi.unstubAllGlobals();
  return { answers, sent, tokens: sent.map(({ body }) => /#enter-(\w+)/.exec(body.text)![1]) };
}
afterEach(() => vi.unstubAllGlobals());

/** A browser: it keeps the cookie it was given. */
function visitor() {
  let cookie = '';
  const send = async (method: string, path: string, body?: unknown, headers: Record<string, string> = { Origin: site.origin }) => {
    const answer = await fetch(new URL(`/api/teachers/${path}`, site), { method, body: body === undefined ? undefined : JSON.stringify(body), headers: { ...headers, ...(cookie && { Cookie: cookie }) } });
    const [set] = answer.headers.getSetCookie();
    if (set) cookie = /max-age=0/i.test(set) ? '' : set.split(';')[0];
    return answer;
  };
  return {
    send,
    post: async (path: string, body: unknown = {}) => (await send('POST', path, body)).status,
    session: async () => (await send('GET', 'session')).json(),
    cookie: () => cookie,
    useCookie: (stolen: string) => void (cookie = stolen),
  };
}
async function loggedIn(uid: string) {
  const browser = visitor();
  // The wait between two links is tested by itself.
  await sql('DELETE FROM verification');
  const { tokens } = await ask(`${uid}@example.com`);
  expect(await browser.post('login', { token: tokens[0] })).toBe(204);
  return browser;
}

describe('asking for a login link', () => {
  it('emails it to the person, and only them', async () => {
    const { answers, sent } = await ask('Ana@Example.com ');
    expect(answers).toEqual([[204, '']]);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ url: 'https://api.resend.com/emails', headers: { Authorization: 'Bearer test-key' }, body: { from: 'Lantern Academy <hello@example.org>', to: ['ana@example.com'], subject: 'Log in to Lantern Academy' } });
    expect(sent[0].body.text).toContain('Hello ana,');
    expect(sent[0].body.text).toMatch(/https:\/\/example\.org\/teachers\/#enter-\w{32}\n/);
  });

  it('answers the same for an unknown email, but sends nothing', async () => {
    const { answers, sent } = await ask('eva@example.com', "' OR 1=1 --", 'ana@example.com');
    expect(answers).toEqual(Array(3).fill([204, '']));
    expect(sent.map(({ body }) => body.to)).toEqual([['ana@example.com']]);
    for (const nonsense of [null, '', { $ne: '' }, 'x'.repeat(201)]) expect((await ask(nonsense)).answers).toEqual([[400, '']]);
  });

  it('sends one link a minute at most', async () => {
    expect((await ask('ana@example.com', 'ana@example.com', 'cora@example.com')).sent.map(({ body }) => body.to[0])).toEqual(['ana@example.com', 'cora@example.com']);
    await sql('UPDATE verification SET createdAt = ?', new Date(Date.now() - 61_000).toISOString());
    expect((await ask('ana@example.com')).sent).toHaveLength(1);
  });

  it('answers the same if the email cannot be sent, and logs no address', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const later: Promise<unknown>[] = [];
    vi.stubGlobal('fetch', async () => new Response('no such address: ana@example.com', { status: 403 }));
    const request = new Request('https://example.org/api/teachers/login-links', { method: 'POST', headers: { Origin: 'https://example.org' }, body: '{"email":"ana@example.com"}' });
    const env = { ...database.env, BETTER_AUTH_SECRET: secret, RESEND_API_KEY: 'test-key', EMAIL_FROM: '' } as Env;
    expect((await teacherArea(request, env, (work) => void later.push(work))).status).toBe(204);
    await Promise.all(later);
    expect(log.mock.calls).toEqual([['A login link was not sent.', 'Resend answered 403']]);
    log.mockRestore();
  });

  it('keeps no copy of the link that would open it', async () => {
    const { tokens } = await ask('ana@example.com');
    expect(JSON.stringify(await sql('SELECT * FROM verification'))).not.toContain(tokens[0]);
  });
});

describe('logging in', () => {
  it('shows each person their own part of the teacher area', async () => {
    expect(await visitor().session()).toEqual({ state: 'signed-out' });
    expect(await (await loggedIn('ana')).session()).toEqual({
      state: 'signed-in',
      teacher: { uid: 'ana', name: 'ana', email: 'ana@example.com', region: 'NCR – National Capital Region', teachingStatus: 'public', status: 'active' },
    });
    expect(await (await loggedIn('ian')).session()).toEqual({ state: 'approver', email: 'ian@example.com' });
    expect(await (await loggedIn('dan')).session()).toEqual({ state: 'needs-invite', email: 'dan@example.com' });
  });

  it('works once for each link, and not with an old or made-up one', async () => {
    const { tokens: [token] } = await ask('ana@example.com');
    expect(await visitor().post('login', { token })).toBe(204);
    expect(await visitor().post('login', { token })).toBe(410);
    const { tokens: [old] } = await ask('cora@example.com');
    await sql("UPDATE verification SET expiresAt = '2026-01-01T00:00:00.000Z'");
    for (const bad of [old, 'made-up']) expect(await visitor().post('login', { token: bad })).toBe(410);
    for (const bad of [null, '', {}]) expect(await visitor().post('login', { token: bad })).toBe(400);
    expect(await count('session')).toBe(1);
  });

  it('stops working if the account is deleted after the link is sent', async () => {
    const { tokens: [token] } = await ask('ana@example.com');
    await sql("DELETE FROM user WHERE id = 'ana'");
    const before = await count('user');
    expect(await visitor().post('login', { token })).toBe(410);
    expect(await count('user')).toBe(before);
  });

  it('keeps the cookie from scripts, from other sites and from the lesson pages', async () => {
    const { tokens: [token] } = await ask('ana@example.com');
    const answer = await visitor().send('POST', 'login', { token });
    const cookie = answer.headers.get('set-cookie')!;
    for (const setting of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/api/teachers/']) expect(cookie).toContain(setting);
    expect(cookie).not.toContain('Domain');
    expect(answer.headers.get('cache-control')).toBe('no-store');
    expect(await answer.text()).toBe('');
  });

  it('stores no address or browser name, and clears out logins that have ended', async () => {
    await sql("INSERT INTO session (id, userId, token, expiresAt, createdAt, updatedAt) VALUES ('old', 'cora', 'old', '2026-01-01T00:00:00.000Z', '', '')");
    const { tokens: [token] } = await ask('ana@example.com');
    await visitor().send('POST', 'login', { token }, { Origin: site.origin, 'User-Agent': 'Test phone', 'CF-Connecting-IP': '203.0.113.7', 'X-Forwarded-For': '203.0.113.7' });
    const rows = await sql('SELECT * FROM session');
    expect(rows).toHaveLength(1);
    expect(JSON.stringify(rows)).not.toMatch(/Test phone|203\.0/);
  });

  it('refuses a made-up cookie', async () => {
    const browser = await loggedIn('ana');
    browser.useCookie(browser.cookie().replace(/=(.)/, (_, c) => `=${c === 'a' ? 'b' : 'a'}`));
    expect(await browser.session()).toEqual({ state: 'signed-out' });
  });
});

it('logging out ends the login itself, not only the cookie', async () => {
  const browser = await loggedIn('ana');
  const copy = browser.cookie();
  expect(await browser.post('logout')).toBe(204);
  expect(browser.cookie()).toBe('');
  browser.useCookie(copy);
  expect(await browser.session()).toEqual({ state: 'signed-out' });
});

describe('pausing', () => {
  it('works at once, and only an approver can undo it', async () => {
    const [ana, ian] = [await loggedIn('ana'), await loggedIn('ian')];
    expect(await ian.post('status', { uid: 'ana', status: 'suspended' })).toBe(204);
    expect(await ana.session()).toMatchObject({ teacher: { status: 'suspended' } });
    expect(await ana.post('status', { uid: 'ana', status: 'active' })).toBe(403);
    expect(await (await loggedIn('ana')).session()).toMatchObject({ teacher: { status: 'suspended' } });
    expect(await ian.post('status', { uid: 'ana', status: 'active' })).toBe(204);
    expect(await ana.session()).toMatchObject({ teacher: { status: 'active' } });
  });

  it('changes nothing else, and never the approver who asks', async () => {
    const ian = await loggedIn('ian');
    expect(await ian.post('status', { uid: 'ana', status: 'owner' })).toBe(400);
    expect(await ian.post('status', { uid: 'nobody', status: 'active' })).toBe(404);
    await sql("INSERT INTO teachers VALUES ('ian', 'NCR', 'public', 'active', 'ian', 0)");
    expect(await ian.post('status', { uid: 'ian', status: 'suspended' })).toBe(403);
  });
});

describe('what is closed', () => {
  const routes = [['GET', 'approvals'], ['POST', 'status']] as const;
  it('approver pages, to everyone else', async () => {
    for (const [method, path] of routes) {
      expect((await visitor().send(method, path, method === 'POST' ? {} : undefined)).status).toBe(401);
      for (const uid of ['ana', 'dan']) expect((await (await loggedIn(uid)).send(method, path, method === 'POST' ? {} : undefined)).status).toBe(403);
    }
  });

  it('writes from other sites', async () => {
    const ian = await loggedIn('ian');
    for (const headers of [{ Origin: 'https://example.com' }, { Origin: 'null' }, {}])
      expect((await ian.send('POST', 'status', { uid: 'ana', status: 'suspended' }, headers as Record<string, string>)).status).toBe(403);
    expect(await sql("SELECT status FROM teachers WHERE user_id = 'ana'")).toEqual([{ status: 'active' }]);
  });

  it("the library's own addresses, such as open sign-up", async () => {
    const before = await count('user');
    for (const path of ['sign-up/email', 'sign-in/magic-link', 'update-user', 'constructor', '']) expect(await visitor().post(path, { email: 'eva@example.com', password: 'mabuhay-1898', name: 'Eva' })).toBe(404);
    expect((await fetch(new URL('/api/auth/sign-up/email', site), { method: 'POST', headers: { Origin: site.origin } })).status).toBe(404);
    expect(await count('user')).toBe(before);
  });

  it('everything on the real site, until it can send email', async () => {
    const env = { ...database.env, BETTER_AUTH_SECRET: secret, EMAIL_FROM: '' } as Env;
    expect(await (await teacherArea(new Request('https://example.org/api/teachers/session'), env, () => {})).json()).toEqual({ state: 'closed' });
  });

  it('everything, until the owner adds the secret', async () => {
    // A folder of its own, because two servers can't open one database.
    const closed = await start(join(state, 'closed'));
    try {
      const { origin } = await closed.url;
      expect(await (await fetch(`${origin}/api/teachers/session`)).json()).toEqual({ state: 'closed' });
      expect((await fetch(`${origin}/api/teachers/login-links`, { method: 'POST', headers: { Origin: origin }, body: JSON.stringify({ email: 'ana@example.com' }) })).status).toBe(404);
      expect((await fetch(`${origin}/teachers/`)).status).toBe(200);
    } finally {
      await closed.dispose();
    }
  });
});

describe('npm run accounts', () => {
  const run = (...args: string[]) => execFileSync('node', ['scripts/accounts.mjs', ...args, '--local', '--persist-to', state], { encoding: 'utf8', stdio: 'pipe' });
  const tokenIn = (printed: string) => /#enter-(\w+)/.exec(printed)![1];

  it('makes an approver, who logs in with the link', async () => {
    const token = tokenIn(run('approver', 'Flor@Example.com', "Flor D'Souza"));
    const flor = visitor();
    expect(await flor.post('login', { token })).toBe(204);
    expect(await flor.session()).toEqual({ state: 'approver', email: 'flor@example.com' });
    expect(await sql("SELECT name FROM user WHERE email = 'flor@example.com'")).toEqual([{ name: "Flor D'Souza" }]);
  }, 30_000);

  it('makes a link for someone whom our emails do not reach, and only for them', async () => {
    const printed = run('login-link', 'ana@example.com', '--site', 'https://example.org');
    expect(printed).toContain('https://example.org/teachers/#enter-');
    const ana = visitor();
    expect(await ana.post('login', { token: tokenIn(printed) })).toBe(204);
    expect(await ana.session()).toMatchObject({ teacher: { uid: 'ana' } });
    expect(() => run('login-link', 'nobody@example.com')).toThrow(/No one has an account/);
  }, 30_000);
});

it('the tables have everything this version of Better Auth needs', async () => {
  const { toBeCreated, toBeAdded } = await getMigrations(createAuth({ ...database.env, BETTER_AUTH_SECRET: secret } as Env, site.origin).options);
  expect([toBeCreated, toBeAdded]).toEqual([[], []]);
});
