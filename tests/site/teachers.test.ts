/** Runs the teacher accounts with Cloudflare's own server and a new, empty database on this computer. */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { hashPassword } from 'better-auth/crypto';
import { getMigrations } from 'better-auth/db/migration';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { getPlatformProxy, unstable_startWorker } from 'wrangler';
import { createAuth } from '../../src/api/auth';
import type { Env } from '../../src/api/worker';

const state = mkdtempSync(join(tmpdir(), 'openacademy-'));
const secret = 'only-for-tests-only-for-tests-only-for-tests';
const start = (persist: string, bindings = {}) => unstable_startWorker({ config: 'wrangler.jsonc', bindings, dev: { server: { port: 0 }, inspector: false, logLevel: 'error', persist } });
let server: Awaited<ReturnType<typeof start>>;
let database: Awaited<ReturnType<typeof getPlatformProxy<Pick<Env, 'DB'>>>>;
let site: URL;
let scrambled: string;
const password = 'mabuhay-1898';
beforeAll(async () => {
  execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'openacademy', '--local', '--persist-to', state], { stdio: 'pipe' });
  server = await start(state, { BETTER_AUTH_SECRET: { type: 'secret_text', value: secret } });
  site = await server.url;
  database = await getPlatformProxy({ configPath: 'wrangler.jsonc', persist: { path: join(state, 'v3') } });
  scrambled = await hashPassword(password);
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
  await sql("INSERT INTO account (id, userId, accountId, providerId, password, createdAt, updatedAt) VALUES (?, ?, ?, 'credential', ?, ?, ?)", uid, uid, uid, scrambled, now, now);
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
    logIn: async (email: string, typed = password) => (await send('POST', 'login', { email, password: typed })).status,
    session: async () => (await send('GET', 'session')).json(),
    cookie: () => cookie,
    useCookie: (stolen: string) => void (cookie = stolen),
  };
}
async function loggedIn(uid: string) {
  const browser = visitor();
  expect(await browser.logIn(`${uid}@example.com`)).toBe(204);
  return browser;
}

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

  it('ignores capital letters in the email', async () => {
    expect(await visitor().logIn('Ana@Example.com')).toBe(204);
  });

  it('answers the same for a wrong password, an unknown email and nonsense', async () => {
    const answers = [];
    for (const body of [{ email: 'ana@example.com', password: 'wrong-password' }, { email: 'eva@example.com', password }, { email: 'ana', password }, { email: { $ne: '' }, password }, null]) {
      const answer = await visitor().send('POST', 'login', body);
      answers.push([answer.status, await answer.text(), answer.headers.get('set-cookie')]);
    }
    expect(answers).toEqual(Array(5).fill([401, '', null]));
    expect(await count('session')).toBe(0);
  });

  it('keeps the cookie from scripts, from other sites and from the lesson pages', async () => {
    const answer = await visitor().send('POST', 'login', { email: 'ana@example.com', password });
    const cookie = answer.headers.get('set-cookie')!;
    for (const setting of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/api/teachers/']) expect(cookie).toContain(setting);
    expect(cookie).not.toContain('Domain');
    expect(answer.headers.get('cache-control')).toBe('no-store');
    expect(await answer.text()).toBe('');
  });

  it("stores no address or browser name, and clears out logins that have ended", async () => {
    await sql("INSERT INTO session (id, userId, token, expiresAt, createdAt, updatedAt) VALUES ('old', 'cora', 'old', '2026-01-01T00:00:00.000Z', '', '')");
    await visitor().send('POST', 'login', { email: 'ana@example.com', password }, { Origin: site.origin, 'User-Agent': 'Test phone', 'CF-Connecting-IP': '203.0.113.7', 'X-Forwarded-For': '203.0.113.7' });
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

describe('a forgotten password', () => {
  const ask = (uid: string) => visitor().post('reset-requests', { email: `${uid}@example.com` });
  const makeLink = async (uid: string) => (await (await loggedIn('ian')).send('POST', 'reset-links', { uid })).json() as Promise<{ token: string; expiresAt: number }>;
  const fresh = 'a-new-password';

  it('goes from asking, through an approver, to a new password', async () => {
    const before = await loggedIn('ana');
    expect(await ask('ana')).toBe(204);
    const approver = await loggedIn('ian');
    const { resets } = await (await approver.send('GET', 'approvals')).json();
    expect(resets).toEqual([{ uid: 'ana', name: 'ana', email: 'ana@example.com', askedAt: expect.any(Number) }]);

    const { token, expiresAt } = await makeLink('ana');
    expect(expiresAt - Date.now()).toBeLessThanOrEqual(3_600_000);
    expect(JSON.stringify(await sql('SELECT * FROM verification'))).not.toContain(token);
    expect(await visitor().post('password', { token, password: fresh })).toBe(204);

    expect(await before.session()).toEqual({ state: 'signed-out' });
    expect(await visitor().logIn('ana@example.com')).toBe(401);
    expect(await visitor().logIn('ana@example.com', fresh)).toBe(204);
    expect(await visitor().post('password', { token, password: 'once-more-please' })).toBe(410);
    expect(await count('verification')).toBe(0);
    expect(await count('reset_requests')).toBe(0);
  });

  it('answers the same for every email, and lists only teachers', async () => {
    for (const uid of ['ana', 'nobody', 'ian', 'dan']) expect(await ask(uid)).toBe(204);
    expect(await ask('ana')).toBe(204);
    expect(await sql('SELECT user_id FROM reset_requests')).toEqual([{ user_id: 'ana' }]);
  });

  it('gives no link for someone who did not ask, or for an approver', async () => {
    const approver = await loggedIn('ian');
    await addPerson('second', 'approver');
    for (const uid of ['ana', 'second', 'ian', 'nobody']) expect(await approver.post('reset-links', { uid })).toBe(404);
    expect(await count('verification')).toBe(0);
  });

  it('refuses an old link, a replaced link, a made-up link and a weak password', async () => {
    await ask('ana');
    const replaced = await makeLink('ana');
    const { token } = await makeLink('ana');
    for (const bad of [replaced.token, 'made-up']) expect(await visitor().post('password', { token: bad, password: fresh })).toBe(410);
    for (const weak of ['short', '', 'x'.repeat(129), null]) expect(await visitor().post('password', { token, password: weak })).toBe(400);
    await sql("UPDATE verification SET expiresAt = '2026-01-01T00:00:00.000Z'");
    expect(await visitor().post('password', { token, password: fresh })).toBe(410);
    expect(await visitor().logIn('ana@example.com')).toBe(204);
  });

  it('forgets a request that no one answered', async () => {
    await sql("INSERT INTO reset_requests VALUES ('ana', ?)", Date.now() - 8 * 86_400_000);
    expect((await (await (await loggedIn('ian')).send('GET', 'approvals')).json()).resets).toEqual([]);
    expect(await count('reset_requests')).toBe(0);
  });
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
  const routes = [['GET', 'approvals'], ['POST', 'reset-links'], ['POST', 'status']] as const;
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
    for (const path of ['sign-up/email', 'update-user', 'constructor', '']) expect(await visitor().post(path, { email: 'eva@example.com', password, name: 'Eva' })).toBe(404);
    expect((await fetch(new URL('/api/auth/sign-up/email', site), { method: 'POST', headers: { Origin: site.origin } })).status).toBe(404);
    expect(await count('user')).toBe(before);
  });

  it('everything, until the owner adds the secret', async () => {
    // A folder of its own, because two servers can't open one database.
    const closed = await start(join(state, 'closed'));
    try {
      const { origin } = await closed.url;
      expect(await (await fetch(`${origin}/api/teachers/session`)).json()).toEqual({ state: 'closed' });
      expect((await fetch(`${origin}/api/teachers/login`, { method: 'POST', headers: { Origin: origin }, body: JSON.stringify({ email: 'ana@example.com', password }) })).status).toBe(404);
      expect((await fetch(`${origin}/teachers/`)).status).toBe(200);
    } finally {
      await closed.dispose();
    }
  });
});

describe('npm run accounts', () => {
  const run = (...args: string[]) => execFileSync('node', ['scripts/accounts.mjs', ...args, '--local', '--persist-to', state], { encoding: 'utf8', stdio: 'pipe' });
  const tokenIn = (printed: string) => /#new-password-(\w+)/.exec(printed)![1];

  it('makes an approver, who chooses a password with the link', async () => {
    const first = tokenIn(run('approver', 'Flor@Example.com', "Flor D'Souza"));
    const link = run('reset-link', 'flor@example.com', '--site', 'https://example.org');
    expect(link).toContain('https://example.org/teachers/#new-password-');
    expect(await visitor().post('password', { token: first, password })).toBe(410);
    expect(await visitor().post('password', { token: tokenIn(link), password })).toBe(204);
    const flor = visitor();
    expect(await flor.logIn('flor@example.com')).toBe(204);
    expect(await flor.session()).toEqual({ state: 'approver', email: 'flor@example.com' });
    expect(await sql("SELECT name FROM user WHERE email = 'flor@example.com'")).toEqual([{ name: "Flor D'Souza" }]);
  }, 60_000);

  it('makes no link for someone without a login', () => {
    expect(() => run('reset-link', 'nobody@example.com')).toThrow(/No one has a login/);
  }, 30_000);
});

it('the tables have everything this version of Better Auth needs', async () => {
  const { toBeCreated, toBeAdded } = await getMigrations(createAuth({ ...database.env, BETTER_AUTH_SECRET: secret } as Env, site.origin).options);
  expect([toBeCreated, toBeAdded]).toEqual([[], []]);
});
