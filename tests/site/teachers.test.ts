/** Runs the teacher accounts with Cloudflare's own server and a new, empty database on this computer. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getMigrations } from 'better-auth/db/migration';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { getPlatformProxy, unstable_startWorker } from 'wrangler';
import { createAuth } from '../../src/api/auth';
import { formRowsADay, isTooMany, sourceOf, startWait } from '../../src/api/limits';
import { teacherArea } from '../../src/api/teachers';
import worker, { type Env } from '../../src/api/worker';
import { emptyParts } from '../../src/lessons/format';
import { connectToCloudflare } from '../../src/teachers/backend/cloudflare';
import type { ApprovalLists, SavedDraft } from '../../src/teachers/backend/types';

// A slow computer can need more than Vitest's usual 5 seconds. A test that is cut off keeps writing, which locks the database for the next ones.
vi.setConfig({ testTimeout: 60_000 });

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

/** Straight into the database. The tests under "joining" go through the site instead. */
async function addPerson(uid: string, as: 'teacher' | 'approver' | 'nothing') {
  const now = new Date().toISOString();
  await sql('INSERT INTO user (id, name, email, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)', uid, uid, `${uid}@example.com`, now, now);
  if (as === 'approver') await sql('INSERT INTO approvers VALUES (?)', uid);
  if (as === 'teacher') await sql("INSERT INTO teachers VALUES (?, 'NCR – National Capital Region', 'public', 'active', ?, 0)", uid, uid);
}
beforeEach(async () => {
  for (const table of ['tries', 'requests', 'invites', 'verification', 'user']) await sql(`DELETE FROM ${table}`);
  await addPerson('ana', 'teacher');
  await addPerson('cora', 'teacher');
  await addPerson('ian', 'approver');
  await addPerson('dan', 'nothing');
});

/**
 * Asks for login links with the same code and database, but run here, so the emails can be caught instead of sent.
 * Returns the answer and what would have reached Resend.
 */
async function askFrom(address: string, ...emails: unknown[]) {
  const sent: { url: string; headers: Record<string, string>; body: { from: string; to: string[]; subject: string; text: string } }[] = [];
  const later: Promise<unknown>[] = [];
  vi.stubGlobal('fetch', async (url: string, { headers, body }: { headers: Record<string, string>; body: string }) => {
    sent.push({ url, headers, body: JSON.parse(body) });
    return new Response(null, { status: 200 });
  });
  const env = { ...database.env, BETTER_AUTH_SECRET: secret, RESEND_API_KEY: 'test-key', EMAIL_FROM: 'Mulat <hello@example.org>' } as Env;
  const answers = [];
  for (const email of emails) {
    const request = new Request('https://example.org/api/teachers/login-links', { method: 'POST', headers: { Origin: 'https://example.org', 'CF-Connecting-IP': address }, body: JSON.stringify({ email }) });
    const answer = await teacherArea(request, env, (work) => void later.push(work));
    answers.push([answer.status, await answer.text()]);
    await Promise.all(later);
  }
  vi.unstubAllGlobals();
  return { answers, sent, tokens: sent.map(({ body }) => /#enter-(\w+)/.exec(body.text)![1]) };
}
const ask = (...emails: unknown[]) => askFrom('203.0.113.50', ...emails);
/** The wait between two links is tested by itself. */
const endWaits = () => sql('UPDATE tries SET ends_at = 0');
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
  await endWaits();
  const { tokens } = await ask(`${uid}@example.com`);
  expect(await browser.post('login', { token: tokens[0] })).toBe(204);
  return browser;
}

describe('asking for a login link', () => {
  it('emails it to the person, and only them', async () => {
    const { answers, sent } = await ask('Ana@Example.com ');
    expect(answers).toEqual([[204, '']]);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ url: 'https://api.resend.com/emails', headers: { Authorization: 'Bearer test-key' }, body: { from: 'Mulat <hello@example.org>', to: ['ana@example.com'], subject: 'Log in to Mulat' } });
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
    const env = { ...database.env, BETTER_AUTH_SECRET: secret } as Env;
    expect(await startWait(env, 'link', 'ana@example.com', 60, Date.now() + 50_000)).toBe(false);
    expect(await startWait(env, 'link', 'ana@example.com', 60, Date.now() + 61_000)).toBe(true);
    await endWaits();
    expect((await ask('ana@example.com')).sent).toHaveLength(1);
  });

  it('sends one link to many who ask at the same moment', async () => {
    const env = { ...database.env, BETTER_AUTH_SECRET: secret } as Env;
    const started = await Promise.all(Array.from({ length: 8 }, () => startWait(env, 'link', 'ana@example.com', 60)));
    expect(started.filter(Boolean)).toHaveLength(1);
    expect((await ask('ana@example.com')).sent).toEqual([]);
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

  it('stores no address or browser name', async () => {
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

const flor = { name: 'Flor Cruz', email: 'flor@example.com', role: 'reviewer', interests: 'Grade 4\nScience' };
const details = { name: 'Flor Cruz', email: 'flor@example.com', region: 'CAR', teachingStatus: 'private' };
const inDays = (days: number) => Date.now() + days * 86_400_000;
const invite = (code: string, email: string, expiresAt = inDays(7)) => sql('INSERT INTO invites (code, name, email, expires_at) VALUES (?, ?, ?, ?)', code, 'Someone', email, expiresAt);
type Browser = ReturnType<typeof visitor>;
const lists = async (approver: Browser): Promise<ApprovalLists> => (await approver.send('GET', 'approvals')).json();

describe('asking to join', () => {
  it('needs no account, and shows the request to approvers', async () => {
    expect(await visitor().post('requests', { ...flor, name: ' Flor Cruz ', email: ' Flor@Example.com' })).toBe(204);
    const { requests } = await lists(await loggedIn('ian'));
    expect(requests).toEqual([{ ...flor, id: expect.any(String), askedAt: expect.any(Number) }]);
    expect(Math.abs(requests[0].askedAt - Date.now())).toBeLessThan(60_000);
  });

  it('must have the right shape', async () => {
    for (const wrong of [{ email: 'nope' }, { email: `${'x'.repeat(200)}@example.com` }, { role: 'admin' }, { role: null }, { interests: 'x'.repeat(501) }, { interests: ' ' }, { name: '' }, { name: 'x'.repeat(101) }, { name: 'Flor\nCruz' }, { name: { a: 1 } }])
      expect(await visitor().post('requests', { ...flor, ...wrong }), JSON.stringify(wrong)).toBe(400);
    expect(await count('requests')).toBe(0);
  });
});

describe('approving', () => {
  it('swaps the request for a code that works for 30 days', async () => {
    const ian = await loggedIn('ian');
    // Asked twice: one code is enough, and no second request stays behind.
    for (let i = 0; i < 2; i++) await visitor().post('requests', flor);
    const [{ id }] = (await lists(ian)).requests;
    expect(await ian.post('approve', { id })).toBe(204);
    const { requests, invites } = await lists(ian);
    expect(requests).toEqual([]);
    expect(invites).toEqual([{ code: expect.stringMatching(/^[A-Z2-9]{10}$/), name: flor.name, email: flor.email, expiresAt: expect.any(Number) }]);
    expect(Math.abs(invites[0].expiresAt - inDays(30))).toBeLessThan(60_000);
    // Another approver was faster.
    expect(await ian.post('approve', { id })).toBe(404);
    expect(await count('invites')).toBe(1);
  });

  it('again gives a new code in place of the old one', async () => {
    const ian = await loggedIn('ian');
    await invite('OLDERCODE2', flor.email);
    await invite('CORASCODE2', 'someone-else@example.com');
    await visitor().post('requests', flor);
    await ian.post('approve', { id: (await lists(ian)).requests[0].id });
    const codes = (await lists(ian)).invites.map(({ code }) => code);
    expect(codes).toHaveLength(2);
    expect(codes).toContain('CORASCODE2');
    expect(codes).not.toContain('OLDERCODE2');
  });

  it('can be declined, and a code can be cancelled', async () => {
    const ian = await loggedIn('ian');
    await visitor().post('requests', flor);
    expect(await ian.post('decline', { id: (await lists(ian)).requests[0].id })).toBe(204);
    await invite('GOODCODE22', flor.email);
    expect(await ian.post('cancel-code', { code: 'GOODCODE22' })).toBe(204);
    expect(await lists(ian)).toMatchObject({ requests: [], invites: [] });
    expect(await visitor().post('join', { ...details, code: 'GOODCODE22' })).toBe(410);
  });
});

describe('joining', () => {
  beforeEach(() => invite('GOODCODE22', flor.email));
  const join = (more = {}, browser = visitor()) => browser.post('join', { ...details, code: 'GOODCODE22', ...more });

  it('makes the account and logs in, whatever the capital letters in the email', async () => {
    const browser = visitor();
    expect(await join({ email: 'Flor@Example.com' }, browser)).toBe(204);
    expect(await browser.session()).toEqual({ state: 'signed-in', teacher: { ...details, uid: expect.any(String), status: 'active' } });
    const [{ accepted_terms_at: accepted }] = await sql("SELECT accepted_terms_at FROM teachers WHERE invite_code = 'GOODCODE22'");
    expect(Math.abs(Number(accepted) - Date.now())).toBeLessThan(60_000);
    const later = await loggedIn('flor');
    expect(await later.session()).toMatchObject({ teacher: { name: flor.name } });
    const { invites, teachers } = await lists(await loggedIn('ian'));
    expect(invites).toEqual([]);
    expect(teachers.map(({ email }) => email)).toContain(flor.email);
  });

  it('works once, even when the code is sent twice at the same moment', async () => {
    expect((await Promise.all([join(), join(), join()])).sort()).toEqual([204, 410, 410]);
    expect(await join()).toBe(410);
    expect(await sql('SELECT count(*) AS n FROM user WHERE email = ?', flor.email)).toEqual([{ n: 1 }]);
  });

  it('gives one answer for a code that is used, old, made up or someone else\'s, and makes no account', async () => {
    await invite('OLDCODE222', flor.email, inDays(-1));
    await invite('USEDCODE22', flor.email);
    await sql("UPDATE invites SET used_by = 'cora', used_at = 0 WHERE code = 'USEDCODE22'");
    const before = await count('user');
    for (const code of ['OLDCODE222', 'USEDCODE22', 'NOSUCHCODE', "' OR 1=1 --"]) expect(await join({ code }), code).toBe(410);
    expect(await join({ email: 'eva@example.com' })).toBe(410);
    expect(await count('user')).toBe(before);
    expect(await sql("SELECT used_by FROM invites WHERE code = 'GOODCODE22'")).toEqual([{ used_by: null }]);
  });

  it('refuses false details, and can\'t set anything else', async () => {
    for (const wrong of [{ name: '' }, { name: 'x'.repeat(101) }, { region: '' }, { teachingStatus: 'owner' }, { code: null }, { email: null }]) expect(await join(wrong), JSON.stringify(wrong)).toBe(400);
    const browser = visitor();
    expect(await join({ uid: 'ian', status: 'suspended', approver: 1 }, browser)).toBe(204);
    expect(await browser.session()).toMatchObject({ state: 'signed-in', teacher: { status: 'active', uid: expect.not.stringMatching(/^ian$/) } });
  });

  it('never opens an account that is already in use', async () => {
    for (const [uid, code] of [['ian', 'IANSCODE22'], ['ana', 'ANASCODE22']]) {
      await invite(code, `${uid}@example.com`);
      const browser = visitor();
      expect(await join({ email: `${uid}@example.com`, code }, browser)).toBe(409);
      expect(await browser.session()).toEqual({ state: 'signed-out' });
      expect(await sql('SELECT name FROM user WHERE id = ?', uid)).toEqual([{ name: uid }]);
    }
  });

  it('gives a login without a role its account', async () => {
    await invite('DANSCODE22', 'dan@example.com');
    const dan = await loggedIn('dan');
    expect(await join({ name: 'Dan', email: 'dan@example.com', code: 'DANSCODE22' }, dan)).toBe(204);
    expect(await dan.session()).toMatchObject({ state: 'signed-in', teacher: { uid: 'dan', name: 'Dan' } });
  });
});

it('old details are deleted each day, as the privacy notice promises', async () => {
  const ask = (id: string, askedAt: number) => sql("INSERT INTO requests VALUES (?, 'Flor', 'flor@example.com', 'other', 'Any', ?)", id, askedAt);
  await ask('old', inDays(-89.5));
  await ask('new', inDays(-88));
  await invite('EXPIRED222', flor.email, inDays(-29.5));
  await invite('JUSTEXPIRE', flor.email, inDays(-28));
  for (const [code, used] of [['USEDLONG22', -29.5], ['USEDNOW222', -28]] as const) {
    await invite(code, flor.email);
    await sql("UPDATE invites SET used_by = 'ana', used_at = ? WHERE code = ?", inDays(used), code);
  }
  await loggedIn('ana');
  await sql("INSERT INTO tries VALUES ('past', 1, ?), ('now', 1, ?)", inDays(-0.01), inDays(0.01));
  for (const [id, expires] of [['ended', -1], ['running', 1]] as const) {
    const time = new Date(inDays(expires)).toISOString();
    await sql("INSERT INTO session (id, userId, token, expiresAt, createdAt, updatedAt) VALUES (?1, 'cora', ?1, ?2, '', '')", id, time);
    await sql("INSERT INTO verification VALUES (?1, ?1, '{}', ?2, '', '')", id, time);
  }
  await worker.scheduled(null, database.env as Env);
  const left = async (column: string, table: string) => (await sql(`SELECT ${column} AS it FROM ${table} ORDER BY it`)).map(({ it }) => it);
  expect(await left('id', 'requests')).toEqual(['new']);
  expect(await left('code', 'invites')).toEqual(['JUSTEXPIRE', 'USEDNOW222']);
  expect(await left('key', "tries WHERE key IN ('past', 'now')")).toEqual(['now']);
  expect(await left('id', "session WHERE userId = 'cora'")).toEqual(['running']);
  expect(await left('id', "verification WHERE id IN ('ended', 'running')")).toEqual(['running']);
  expect(await count('teachers')).toBe(2);
});

describe('floods', () => {
  const env = () => ({ ...database.env, BETTER_AUTH_SECRET: secret, RESEND_API_KEY: 'test-key', EMAIL_FROM: '' }) as Env;
  const from = async (address: string, path: string, body: unknown = {}) => {
    const request = new Request(`https://example.org/api/teachers/${path}`, { method: 'POST', headers: { Origin: 'https://example.org', 'CF-Connecting-IP': address }, body: JSON.stringify(body) });
    const later: Promise<unknown>[] = [];
    const { status } = await teacherArea(request, env(), (work) => void later.push(work));
    await Promise.all(later);
    return status;
  };

  it.each([['requests', 30], ['join', 60], ['login-links', 60], ['login', 60]])('of %s from one connection stop at %i an hour, while others go on', async (path, most) => {
    const answers = [];
    for (let i = 0; i < most + 2; i++) answers.push(await from('203.0.113.7', path));
    expect(answers).toEqual([...Array(most).fill(400), 429, 429]);
    expect(await from('203.0.113.8', path)).toBe(400);
    // Someone who tried too many codes can still log in.
    expect(await from('203.0.113.7', path === 'login' ? 'join' : 'login')).toBe(400);
  });

  it('are counted exactly, even at the same moment, and start again after the hour', async () => {
    const hour = 1_800_000_000_000;
    const tries = await Promise.all(Array.from({ length: 8 }, () => isTooMany(env(), 'test', 'ana', 5, 1, hour)));
    expect(tries.filter((refused) => !refused)).toHaveLength(5);
    expect(await isTooMany(env(), 'test', 'ana', 5, 1, hour + 3_599_999)).toBe(true);
    expect(await isTooMany(env(), 'test', 'ana', 5, 1, hour + 3_600_000)).toBe(false);
  });

  it('of links stop at a daily limit that a stranger on one connection cannot use up for a teacher', async () => {
    const answers: unknown[] = [];
    const many = async (address: string, times: number, email = 'ana@example.com') => {
      let sent = 0;
      for (let i = 0; i < times; i++) {
        await endWaits();
        const asked = await askFrom(address, email);
        answers.push(...asked.answers);
        sent += asked.sent.length;
      }
      return sent;
    };
    expect(await many('203.0.113.1', 12)).toBe(10);
    // Someone past their limit doesn't start the wait again, so Ana can ask at once.
    expect((await askFrom('203.0.113.2', 'ana@example.com')).sent).toHaveLength(1);
    expect(await many('203.0.113.2', 11)).toBe(9);
    expect(await many('203.0.113.3', 12)).toBe(10);
    expect(await many('203.0.113.4', 2)).toBe(0);
    expect((await askFrom('203.0.113.4', 'cora@example.com')).sent).toHaveLength(1);
    // From outside, all of it looks the same.
    expect(answers).toEqual(Array(answers.length).fill([204, '']));

    // With the forms' rows for the day used up too, asking from new connections writes nothing, whether Ana's links are used up or Cora must wait.
    await endWaits();
    const today = Math.floor(Date.now() / 86_400_000);
    await sql('INSERT OR REPLACE INTO tries (key, n, ends_at) VALUES (?, ?, ?)', `forms ${today}`, formRowsADay, (today + 1) * 86_400_000);
    expect((await askFrom('203.0.113.5', 'cora@example.com')).sent).toHaveLength(1);
    const before = await sql('SELECT * FROM tries ORDER BY key');
    for (const address of ['203.0.113.6', '203.0.113.7']) expect((await askFrom(address, 'ana@example.com', 'cora@example.com')).sent).toEqual([]);
    expect(await sql('SELECT * FROM tries ORDER BY key')).toEqual(before);
  });

  it('of links for some people do not stop links for others on the same connection', async () => {
    await addPerson('flor', 'teacher');
    for (const uid of ['ana', 'dan', 'ian', 'flor']) {
      for (let i = 0; i < 10; i++) {
        await endWaits();
        expect((await askFrom('203.0.113.1', `${uid}@example.com`)).sent).toHaveLength(1);
      }
    }
    expect((await askFrom('203.0.113.1', 'cora@example.com')).sent).toHaveLength(1);
  });

  it('of links from one connection stop at 80 a day, before they use up our emails', async () => {
    for (let i = 0; i < 79; i++) await isTooMany(env(), 'links from here', '203.0.113.1', 80, 24);
    expect((await askFrom('203.0.113.1', 'ana@example.com', 'cora@example.com')).sent.map(({ body }) => body.to[0])).toEqual(['ana@example.com']);
    expect((await askFrom('203.0.113.2', 'cora@example.com')).sent).toHaveLength(1);
  });

  it('of links from one connection do not show whether someone else has an account', async () => {
    for (const other of ['cora@example.com', 'nobody@example.com']) {
      await sql('DELETE FROM tries');
      for (let i = 0; i < 78; i++) await isTooMany(env(), 'links from here', '203.0.113.1', 80, 24);
      // Asked twice within the minute, it counts once, with or without an account.
      await askFrom('203.0.113.1', other, other);
      expect((await askFrom('203.0.113.1', 'ana@example.com')).sent, other).toHaveLength(1);
      await endWaits();
      expect((await askFrom('203.0.113.1', 'ana@example.com')).sent, other).toHaveLength(0);
    }
  });

  it('of links for one unknown email set rows aside only once a minute', async () => {
    await askFrom('203.0.113.1', ...Array(3).fill('eva@example.com'));
    // 2 for each try of the form, and 5 for the one that started the wait.
    expect(await sql("SELECT n FROM tries WHERE key LIKE 'forms %'")).toEqual([{ n: 11 }]);
  });

  it('of links asked for before someone joins do not use up their links', async () => {
    for (let i = 0; i < 10; i++) {
      await endWaits();
      expect((await askFrom('203.0.113.1', 'flor@example.com')).sent).toEqual([]);
    }
    await addPerson('flor', 'teacher');
    await endWaits();
    expect((await askFrom('203.0.113.1', 'flor@example.com')).sent).toHaveLength(1);
  });

  it('of requests from many connections stop at 200 a day', async () => {
    for (let i = 0; i < 199; i++) await isTooMany(env(), 'requests', 'everyone', 200, 24);
    expect(await from('203.0.113.1', 'requests', flor)).toBe(204);
    expect(await from('203.0.113.2', 'requests', flor)).toBe(503);
    expect(await count('requests')).toBe(1);
  });

  it('are counted without keeping an address or an email', async () => {
    await from('203.0.113.7', 'login');
    await ask('ana@example.com');
    const rows = await sql('SELECT * FROM tries');
    expect(rows.length).toBeGreaterThan(1);
    // The day's total for everyone together is the only key that can be read.
    for (const { key } of rows) expect(key).toMatch(/^([0-9a-f]{64}|forms \d+)$/);
  });

  it('from many connections neither use up the database for the day nor keep teachers out', async () => {
    const { tokens: [token] } = await ask('ana@example.com');
    await invite('GOODCODE22', flor.email);
    const today = Math.floor(Date.now() / 86_400_000);
    await sql('INSERT OR REPLACE INTO tries (key, n, ends_at) VALUES (?, ?, ?)', `forms ${today}`, formRowsADay - 2, (today + 1) * 86_400_000);
    expect(await from('203.0.113.1', 'login')).toBe(400);
    const before = await sql('SELECT * FROM tries ORDER BY key');
    const links = await count('verification');
    for (const path of ['login', 'join', 'login-links', 'requests']) expect(await from('203.0.113.2', path), path).toBe(400);
    expect(await from('203.0.113.2', 'login', { token: 'made-up' })).toBe(410);
    expect(await from('203.0.113.2', 'join', { ...details, code: 'NOSUCHCODE' })).toBe(410);
    expect(await from('203.0.113.2', 'login-links', { email: 'eva@example.com' })).toBe(204);
    expect(await sql('SELECT * FROM tries ORDER BY key')).toEqual(before);
    expect(await count('verification')).toBe(links);

    expect(await from('203.0.113.2', 'login', { token })).toBe(204);
    expect(await from('203.0.113.2', 'join', { ...details, code: 'GOODCODE22' })).toBe(204);
    expect((await ask('cora@example.com')).sent).toHaveLength(1);
    expect(await from('203.0.113.2', 'requests', flor)).toBe(204);
  });

  it('of text are not read', async () => {
    expect(await from('203.0.113.7', 'login', { token: 'x'.repeat(5000) })).toBe(413);
    expect(await from('203.0.113.7', 'drafts', { parts: 'x'.repeat(500_000) })).toBe(413);
    expect(await from('203.0.113.7', 'drafts', { parts: 'x'.repeat(5000) })).toBe(401);
  });

  it('see one home as one connection', () => {
    const source = (address: string) => sourceOf(new Request('https://example.org', { headers: { 'CF-Connecting-IP': address } }));
    expect(source('203.0.113.7')).toBe('203.0.113.7');
    for (const same of ['2001:db8:0:1200::1', '2001:DB8::1201:a:b:c:d', '2001:0db8:0000:12ff:ffff:1:2:3']) expect(source(same), same).toBe('2001:db8:0:12');
    expect(source('2001:db8:0:1300::1')).toBe('2001:db8:0:13');
    expect(source('2001:db8:0:0123::1')).toBe('2001:db8:0:1');
    for (const same of ['2001:db8::1', '2001:db8:0:12::1', '2001:db8:0:0012::1']) expect(source(same), same).toBe('2001:db8:0:');
    expect(source('::1')).toBe('0:0:0:');
  });
});

const full = Object.fromEntries(Object.keys(emptyParts()).map((key) => [key, 'Text']));
const draft = { planId: 'make-ten', status: 'draft', minutes: 15, materials: '', aiUse: 'none', parts: emptyParts(), savedBy: 'phone' };
const sent = { ...draft, status: 'submitted', materials: 'Paper', parts: full };
const readAll = async (browser: Browser): Promise<SavedDraft[]> => (await browser.send('GET', 'drafts')).json();

describe('drafts', () => {
  const read = async (browser: Browser) => (await readAll(browser)).map(({ note, ...rest }) => (expect(note).toBeNull(), rest));

  it('started on one device open on another', async () => {
    const phone = await loggedIn('ana');
    expect(await read(phone)).toEqual([]);
    expect(await phone.post('drafts', draft)).toBe(204);
    const changed = { ...draft, minutes: 20.5, aiUse: 'assisted', parts: { ...emptyParts(), explanation: "Ñ 🥭 <b>\n'; DROP TABLE drafts" } };
    expect(await phone.post('drafts', changed)).toBe(204);
    expect(await read(await loggedIn('ana'))).toEqual([changed]);
  });

  it('are locked once sent, for every page', async () => {
    const ana = await loggedIn('ana');
    await ana.post('drafts', draft);
    expect(await ana.post('drafts', sent)).toBe(204);
    for (const change of [sent, draft, { ...draft, savedBy: 'laptop', openedFrom: 'phone' }]) expect(await ana.post('drafts', change)).toBe(423);
    expect(await read(ana)).toEqual([sent]);
    expect(await ana.post('drafts', { ...draft, planId: 'count-to-100' })).toBe(204);
  });

  it('are never overwritten by a page that has not seen the newest version', async () => {
    const ana = await loggedIn('ana');
    await ana.post('drafts', draft);
    const laptop = { ...draft, savedBy: 'laptop', openedFrom: 'phone' };
    // The second save is the same page again. It may not know that its first one arrived.
    for (const minutes of [20, 21]) expect(await ana.post('drafts', { ...laptop, minutes })).toBe(204);
    for (const old of [draft, { ...draft, savedBy: 'tablet' }, { ...draft, savedBy: 'tablet', openedFrom: 'phone' }, { ...sent, savedBy: 'tablet' }]) expect(await ana.post('drafts', old)).toBe(409);
    expect(await read(ana)).toMatchObject([{ minutes: 21, savedBy: 'laptop' }]);
    expect(await ana.post('drafts', { ...draft, openedFrom: 'laptop' })).toBe(204);
  });

  it('are seen and changed only by their writer', async () => {
    const [ana, cora] = [await loggedIn('ana'), await loggedIn('cora')];
    await ana.post('drafts', draft);
    await ana.post('drafts', { ...sent, planId: 'count-to-100' });
    expect(await read(cora)).toEqual([]);
    expect(await cora.post('drafts', { ...draft, minutes: 30, userId: 'ana', user_id: 'ana' })).toBe(204);
    expect((await read(ana)).map(({ minutes }) => minutes)).toEqual([15, 15]);
    expect(await sql("SELECT minutes FROM drafts WHERE user_id = 'cora'")).toEqual([{ minutes: 30 }]);
  });

  it('are closed to everyone without a teacher account, approvers too', async () => {
    await (await loggedIn('ana')).post('drafts', sent);
    for (const [browser, status] of [[visitor(), 401], [await loggedIn('dan'), 403], [await loggedIn('ian'), 403]] as const) {
      const answer = await browser.send('GET', 'drafts');
      expect([answer.status, await answer.text()]).toEqual([status, '']);
      expect(await browser.post('drafts', draft)).toBe(status);
    }
    expect(await count('drafts')).toBe(1);
  });

  it('can be read but not changed by a paused teacher', async () => {
    const ana = await loggedIn('ana');
    await ana.post('drafts', draft);
    await sql("UPDATE teachers SET status = 'suspended' WHERE user_id = 'ana'");
    expect(await ana.post('drafts', { ...draft, minutes: 20 })).toBe(403);
    expect(await read(ana)).toEqual([draft]);
  });

  it('must have the right shape', async () => {
    const ana = await loggedIn('ana');
    const { explanation: _, ...oneShort } = full;
    const wrong = [
      { planId: 'no-such-lesson' }, { planId: null }, { status: 'approved' }, { minutes: '15' }, { minutes: null }, { materials: 'x'.repeat(201) }, { materials: null }, { aiUse: 'some' },
      { savedBy: '' }, { savedBy: undefined }, { savedBy: 'x'.repeat(201) }, { openedFrom: 1 },
      { parts: null }, { parts: 'Text' }, { parts: oneShort }, { parts: { ...full, explanation: 1 } }, { parts: { ...full, explanation: 'x'.repeat(20_001) } },
    ];
    for (const change of wrong) expect(await ana.post('drafts', { ...draft, ...change }), JSON.stringify(change).slice(0, 80)).toBe(400);
    // What the editor checks before sending is checked again here.
    for (const change of [{ minutes: 90 }, { minutes: 15.5 }, { materials: ' ' }, { parts: emptyParts() }, { parts: { ...full, practice: 'See https://example.com' } }])
      expect(await ana.post('drafts', { ...sent, ...change }), JSON.stringify(change).slice(0, 80)).toBe(400);
    expect(await count('drafts')).toBe(0);
    expect(await ana.post('drafts', { ...draft, extra: 1, parts: { ...full, extra: 'x' } })).toBe(204);
    expect(await read(ana)).toEqual([{ ...draft, parts: full }]);
  });

  it('can be as long as the editor allows', async () => {
    const ana = await loggedIn('ana');
    const longest = Object.fromEntries(Object.keys(full).map((key) => [key, 'ñ'.repeat(20_000)]));
    expect(await ana.post('drafts', { ...draft, parts: longest })).toBe(204);
    expect((await read(ana))[0].parts).toEqual(longest);
  });

  it('go when the account does', async () => {
    await (await loggedIn('ana')).post('drafts', draft);
    await sql("DELETE FROM user WHERE id = 'ana'");
    expect(await count('drafts')).toBe(0);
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
  const routes = [['GET', 'approvals'], ['POST', 'approve'], ['POST', 'decline'], ['POST', 'cancel-code'], ['POST', 'status']] as const;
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
  });

  it('makes a link for someone whom our emails do not reach, and only for them', async () => {
    const printed = run('login-link', 'ana@example.com', '--site', 'https://example.org');
    expect(printed).toContain('https://example.org/teachers/#enter-');
    const ana = visitor();
    expect(await ana.post('login', { token: tokenIn(printed) })).toBe(204);
    expect(await ana.session()).toMatchObject({ teacher: { uid: 'ana' } });
    expect(() => run('login-link', 'nobody@example.com')).toThrow(/No one has an account/);
  });
});

it('closing an account deletes everything about that person, and nothing else', async () => {
  const run = (...args: string[]) => execFileSync('node', ['scripts/accounts.mjs', 'close', ...args, '--local', '--persist-to', state], { encoding: 'utf8', stdio: 'pipe' });
  const [ana, cora] = [await loggedIn('ana'), await loggedIn('cora')];
  await ana.post('drafts', sent);
  await ana.post('drafts', { ...draft, planId: 'count-to-100' });
  await cora.post('drafts', draft);
  for (const uid of ['ana', 'cora']) {
    await sql("INSERT INTO requests VALUES (?1, ?1, ?2, 'other', 'Any', 0)", uid, `${uid}@example.com`);
    await invite(`${uid}UNUSED`, `${uid}@example.com`);
    await invite(`${uid}USED`, `${uid}@example.com`);
    await sql('UPDATE invites SET used_by = ?, used_at = 0 WHERE code = ?', uid, `${uid}USED`);
    await endWaits();
    await ask(`${uid}@example.com`);
  }
  // Every table, so one that is added later can't be forgotten.
  const tables = (await sql("SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE '%cf_%' AND name NOT LIKE 'sqlite_%' AND name <> 'd1_migrations'")).map(({ name }) => String(name));
  const mentions = async (uid: string) => {
    const found = [];
    for (const table of tables) if (new RegExp(`"${uid}"|${uid}@`).test(JSON.stringify(await sql(`SELECT * FROM ${table}`)))) found.push(table);
    return found.sort();
  };
  const everywhere = ['drafts', 'invites', 'requests', 'session', 'teachers', 'user', 'verification'];
  expect(await mentions('ana')).toEqual(everywhere);

  const shown = run('Ana@example.com');
  for (const line of ['an account named ana', '2 unfinished or sent lessons, 1 of them waiting', '1 requests', '2 invitation codes', 'Nothing is deleted yet']) expect(shown).toContain(line);
  expect(await mentions('ana')).toEqual(everywhere);

  expect(run('ana@example.com', '--yes')).toContain('Deleted.');
  expect(await mentions('ana')).toEqual([]);
  expect(await ana.session()).toEqual({ state: 'signed-out' });
  expect(await mentions('cora')).toEqual(everywhere);
  expect(() => run('ana@example.com', '--yes')).toThrow(/We keep nothing/);
});

describe('npm run admin', () => {
  // A folder of its own, because collecting a lesson writes files.
  const folder = join(state, 'copy');
  const run = (...args: string[]) => execFileSync('node', [join(process.cwd(), 'scripts/admin.mjs'), ...args, '--local', '--persist-to', state], { cwd: folder, encoding: 'utf8', stdio: 'pipe' });
  beforeAll(() => {
    mkdirSync(join(folder, 'src/content/contributors'), { recursive: true });
    writeFileSync(join(folder, 'src/content/contributors/maria.yaml'), '');
  });

  it('returns a lesson with a note, which only its teacher sees', async () => {
    const [ana, cora] = [await loggedIn('ana'), await loggedIn('cora')];
    for (const teacher of [ana, cora]) await teacher.post('drafts', sent);
    const note = "Don't say \"heavy\"; say 'mass'.\nThe answer to 2 is 7 -- not 8.";
    expect(run('return', 'make-ten', ' Ana@example.com', note)).toContain('ana@example.com can change this lesson again');
    expect(await readAll(ana)).toEqual([{ ...sent, status: 'draft', note }]);
    expect(await readAll(cora)).toMatchObject([{ status: 'submitted', note: null }]);
    // The teacher can't change the note, and it stays for the next reviewer.
    expect(await ana.post('drafts', { ...sent, note: 'Perfect' })).toBe(204);
    expect(await readAll(ana)).toMatchObject([{ status: 'submitted', note }]);
    expect(run('drafts')).toMatch(/make-ten.*ana@example\.com.*yes[^]*make-ten.*cora@example\.com.*no|cora@example\.com.*no[^]*ana@example\.com.*yes/);
  });

  it('needs a note, and a lesson that is waiting', async () => {
    const ana = await loggedIn('ana');
    await ana.post('drafts', { ...sent, status: 'draft' });
    expect(run('drafts')).toContain('No lesson is waiting');
    for (const [args, message] of [
      [['return', 'make-ten', 'ana@example.com', ' '], /Say what to fix/],
      [['return', 'make-ten', 'ana@example.com', 'x'.repeat(2001)], /under 2000/],
      [['return', 'make-ten', 'ana@example.com', 'Fix it'], /No lesson like that/],
      [['return', 'no-such-lesson', 'ana@example.com', 'Fix it'], /is not a lesson/],
      [['read', 'make-ten'], /No lesson like that/],
    ] as const) expect(() => run(...args), args.join(' ').slice(0, 60)).toThrow(message);
    expect(await readAll(ana)).toMatchObject([{ status: 'draft', note: null }]);
  });

  it('shows a lesson, and saves it as a file with an exam to fill in', async () => {
    const [ana, cora] = [await loggedIn('ana'), await loggedIn('cora')];
    await ana.post('drafts', { ...sent, parts: { ...full, explanation: "It's 10.\u001b[2J\n## Mine" } });
    await cora.post('drafts', sent);
    expect(() => run('read', 'make-ten')).toThrow(/More than one teacher/);
    const shown = run('read', 'make-ten', 'ana@example.com');
    expect(shown).toContain("It's 10.[2J\n### Mine");
    expect(shown).not.toContain('\u001b');
    expect(() => run('collect', 'make-ten', '../maria', 'ana@example.com')).toThrow(/Name the writer/);
    run('collect', 'make-ten', 'maria', 'ana@example.com');
    const place = 'grade-1/mathematics/make-ten';
    const lesson = readFileSync(join(folder, `src/content/lessons/${place}.md`), 'utf8');
    expect(lesson).toMatch(/^---\nplan: make-ten\nminutes: 15\nmaterials: "Paper"\nauthor: maria\naiUse: none\nreview:\n  status: pending\n---/);
    expect(existsSync(join(folder, `src/content/exams/${place}.yaml`))).toBe(true);
    expect(() => run('collect', 'make-ten', 'maria', 'ana@example.com')).toThrow(/already exists/);
  });
});

it('the teacher screens take any good answer with nothing in it as done', async () => {
  vi.stubGlobal('fetch', async (path: string) => (path.endsWith('/session') ? Response.json({ state: 'signed-out' }) : new Response(null, { status: 201 })));
  const backend = await connectToCloudflare();
  expect(await backend!.askForLink('ana@example.com')).toBeUndefined();
});

it('the tables have everything this version of Better Auth needs', async () => {
  const { toBeCreated, toBeAdded } = await getMigrations(createAuth({ ...database.env, BETTER_AUTH_SECRET: secret } as Env, site.origin).options);
  expect([toBeCreated, toBeAdded]).toEqual([[], []]);
});
