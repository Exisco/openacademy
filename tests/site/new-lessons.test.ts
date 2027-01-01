/** Runs the sign-up for emails with Cloudflare's own database on this computer. Nothing reaches Resend. */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { getPlatformProxy } from 'wrangler';
import { newLessons } from '../../src/api/new-lessons';
import { formRowsADay, signUpRowsADay } from '../../src/api/limits';
import type { Env } from '../../src/api/worker';
import { dateIn } from '../../src/newsletter/pause';
import { grades } from '../../src/newsletter/resend';

vi.setConfig({ testTimeout: 60_000 });

const state = mkdtempSync(join(tmpdir(), 'openacademy-'));
let database: Awaited<ReturnType<typeof getPlatformProxy<Pick<Env, 'DB'>>>>;
let env: Env;
beforeAll(async () => {
  execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'openacademy', '--local', '--persist-to', state], { stdio: 'pipe' });
  database = await getPlatformProxy({ configPath: 'wrangler.jsonc', persist: { path: join(state, 'v3') } });
  env = { ...database.env, RESEND_API_KEY: 'test-key', EMAIL_FROM: 'Mulat <login@example.org>' } as Env;
}, 60_000);
afterAll(async () => {
  await database?.dispose();
  rmSync(state, { recursive: true, force: true });
});

interface Sent { method: string; path: string; body: Record<string, unknown> }
let sent: Sent[];
let resendAnswers: (path: string, method: string) => Response;
beforeEach(async () => {
  // The clock stands still, because the limits start again with each new hour and day, also in the middle of a test.
  const started = Date.now();
  vi.spyOn(Date, 'now').mockReturnValue(started);
  await database.env.DB.exec('DELETE FROM tries');
  sent = [];
  const list = (names: string[]) => Response.json({ data: names.map((name) => ({ id: `id of ${name}`, name })), has_more: false });
  resendAnswers = (path, method) => {
    if (path === 'segments') return list(['Parents']);
    if (path === 'topics') return list(grades.map(({ name }) => name));
    return path.startsWith('contacts/') && method === 'GET' ? new Response('no such contact: ana@example.com', { status: 404 }) : Response.json({ id: 'ana-id' });
  };
  vi.stubGlobal('fetch', async (url: string, { method, body }: { method: string; body?: string }) => {
    const path = new URL(url).pathname.slice(1);
    if (method !== 'GET') sent.push({ method, path, body: body && JSON.parse(body) });
    return resendAnswers(path, method);
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const site = 'https://example.org';
const post = (things: string, body: unknown, { headers = {}, open = true, method = 'POST' }: { headers?: Record<string, string>; open?: boolean; method?: string } = {}) =>
  newLessons(new Request(`${site}/api/${things}`, { method, ...(method !== 'GET' && { body: typeof body === 'string' ? body : JSON.stringify(body) }), headers: { Origin: site, 'CF-Connecting-IP': '192.0.2.1', ...headers } }), env, open);
const wish = { email: ' Ana@Example.com ', grades: ['grade-1', 'kinder'], language: 'en' };
const tokenIn = ({ body }: Sent) => /https:\/\/mulat\.ph\/(?:\w+\/)?new-lessons\/#confirm-(\S+)/.exec(body.text as string)![1];

it('emails a link first, and puts the parent on the list only after it is used', async () => {
  expect(await post('subscription-requests', wish)).toBe(202);
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({ path: 'emails', body: { from: 'Mulat <lessons@mulat.ph>', to: ['ana@example.com'], subject: 'Confirm: new lessons from Mulat' } });
  expect(sent[0].body.html).toContain(tokenIn(sent[0]));
  expect(await post('subscriptions', { token: tokenIn(sent[0]) })).toBe(201);
  expect(sent.slice(1)).toEqual([{ method: 'POST', path: 'contacts', body: {
    email: 'ana@example.com', unsubscribed: false, segments: [{ id: 'id of Parents' }],
    topics: [{ id: 'id of Kinder', subscription: 'opt_in' }, { id: 'id of Grade 1', subscription: 'opt_in' }],
  } }, { method: 'PATCH', path: 'contacts/ana-id', body: { properties: { pause_link: expect.stringMatching(/^ana-id\.[0-9a-f]{32}$/) } } }]);
});

it('keeps no address, not even the ones that never confirm', async () => {
  await post('subscription-requests', wish);
  const { results } = await database.env.DB.prepare('SELECT * FROM tries').all();
  // Three limits for a day and one for an hour, and the day's rows.
  expect(results).toHaveLength(5);
  expect(JSON.stringify(results)).not.toMatch(/ana|example|192\.0/i);
});

it.each([
  ['no grade', { ...wish, grades: [] }], ['a made-up grade', { ...wish, grades: ['grade-1', 'grade-7'] }], ['the same grade twice', { ...wish, grades: ['grade-1', 'grade-1'] }],
  ['no address', { ...wish, email: '' }], ['two lines as an address', { ...wish, email: 'ana@example.com\nbcc: eva@example.com' }], ['a name around the address', { ...wish, email: 'x<ana@example.com>' }], ['two addresses', { ...wish, email: 'ana,eva@example.com' }], ['a made-up language', { ...wish, language: 'constructor' }], ['nothing', null], ['no JSON', 'grades'],
])('refuses %s', async (_, body) => {
  expect(await post('subscription-requests', body)).toBe(400);
  expect(sent).toEqual([]);
});

it('refuses a link that we did not make', async () => {
  expect(await post('subscriptions', { token: 'made.up' })).toBe(410);
  expect(sent).toEqual([]);
});

it('refuses other sites, other methods and other addresses', async () => {
  expect(await post('subscription-requests', wish, { headers: { Origin: 'https://example.com' } })).toBe(403);
  expect(await post('subscription-requests', wish, { method: 'GET' })).toBe(405);
  // Opening an address is never enough to join: mail apps open links to check them.
  expect(await post('subscriptions', wish, { method: 'GET' })).toBe(405);
  expect(await post('subscribers', wish)).toBe(404);
  expect(sent).toEqual([]);
});

it('is reached through the Worker at both addresses', async () => {
  const contact = '../../src/config/contact';
  vi.resetModules();
  vi.doMock(contact, async (original) => ({ ...(await original<typeof import('../../src/config/contact')>()), lessonEmailsOpen: true }));
  try {
    const { default: open } = await import('../../src/api/worker');
    for (const things of ['subscription-requests', 'subscriptions', 'pauses']) {
      const answer = await open.fetch(new Request(`${site}/api/${things}`), env, {} as never);
      expect([answer.status, answer.headers.get('Allow')], things).toEqual([405, things === 'pauses' ? 'POST, DELETE' : 'POST']);
    }
  } finally {
    vi.doUnmock(contact);
    vi.resetModules();
  }
});

it("can't fill a stranger's mailbox,and says nothing about it", async () => {
  for (let n = 0; n < 5; n++) expect(await post('subscription-requests', wish, { headers: { 'CF-Connecting-IP': `192.0.2.${n}` } })).toBe(202);
  expect(await post('subscription-requests', { ...wish, email: 'ana+more@example.com' })).toBe(202);
  expect(sent).toHaveLength(3);
});

it('counts every spelling of one Gmail address together', async () => {
  for (const email of ['anacruz@gmail.com', 'ana.cruz@gmail.com', 'a.na.cruz+x@gmail.com', 'an.acruz@googlemail.com']) expect(await post('subscription-requests', { ...wish, email })).toBe(202);
  expect(sent).toHaveLength(3);
  // Elsewhere a dot can make it another person's address.
  for (const email of ['anacruz@example.com', 'ana.cruz@example.com', 'a.na.cruz@example.com', 'an.acruz@example.com']) await post('subscription-requests', { ...wish, email });
  expect(sent).toHaveLength(7);
});

it('lets parents confirm on a connection that has used up its requests', async () => {
  for (let n = 0; n < 20; n++) await post('subscription-requests', { ...wish, email: `${n}@example.com` });
  expect(await post('subscription-requests', wish)).toBe(429);
  const emails = [...sent];
  expect(emails).toHaveLength(20);
  for (const email of emails) expect(await post('subscriptions', { token: tokenIn(email) })).toBe(201);
});

it('lets one connection use up only a part of the emails of a day', async () => {
  const hour = 3_600_000;
  const midnight = Math.floor(Date.now() / (24 * hour)) * 24 * hour;
  const clock = vi.spyOn(Date, 'now');
  const answers: number[] = [];
  for (let n = 0; n < 32; n++) {
    clock.mockReturnValue(midnight + Math.floor(n / 16) * hour);
    answers.push(await post('subscription-requests', { ...wish, email: `${n}@example.com` }));
  }
  clock.mockRestore();
  expect(answers).toEqual([...Array(30).fill(202), 503, 503]);
  expect(sent).toHaveLength(30);
});

it('stops one connection after 20 tries an hour, and everyone after 80 emails a day', async () => {
  const answers: number[] = [];
  for (let n = 0; n < 21; n++) answers.push(await post('subscription-requests', { ...wish, email: `${n}@example.com` }));
  expect(answers.filter((status) => status === 202)).toHaveLength(20);
  expect(answers.at(-1)).toBe(429);
  for (let n = 21; n <= 80; n++) expect(await post('subscription-requests', { ...wish, email: `${n}@example.com` }, { headers: { 'CF-Connecting-IP': `198.51.100.${n}` } })).toBe(202);
  expect(await post('subscription-requests', { ...wish, email: 'late@example.com' }, { headers: { 'CF-Connecting-IP': '203.0.113.1' } })).toBe(503);
  expect(sent).toHaveLength(80);
});

const allTries = async () => (await database.env.DB.prepare('SELECT * FROM tries ORDER BY key').all()).results;
const useUp = (total: string, rows: number) => {
  const day = Math.floor(Date.now() / 86_400_000);
  return database.env.DB.prepare('INSERT OR REPLACE INTO tries (key, n, ends_at) VALUES (?, ?, ?)').bind(`${total} ${day}`, rows, (day + 1) * 86_400_000).run();
};

it('writes nothing more once the emails or the rows of the day are used up', async () => {
  await useUp('sign-up', signUpRowsADay);
  const full = await allTries();
  expect(await post('subscription-requests', wish)).toBe(503);
  expect(await allTries()).toEqual(full);
  expect(sent).toEqual([]);

  await database.env.DB.exec('DELETE FROM tries');
  for (let n = 0; n < 80; n++) await post('subscription-requests', { ...wish, email: `${n}@example.com` }, { headers: { 'CF-Connecting-IP': `198.51.100.${n}` } });
  expect(sent).toHaveLength(80);
  const before = await allTries();
  expect(await post('subscription-requests', wish)).toBe(503);
  expect(await allTries()).toEqual(before);
});

it('writes nothing for a mailbox or a connection that is past its limit', async () => {
  for (let n = 0; n < 3; n++) await post('subscription-requests', wish);
  const before = await allTries();
  expect(await post('subscription-requests', wish)).toBe(202);
  expect(await allTries()).toEqual(before);
  const clock = vi.spyOn(Date, 'now');
  const midnight = Math.floor(Date.now() / 86_400_000) * 86_400_000;
  await database.env.DB.exec('DELETE FROM tries');
  for (let n = 0; n < 30; n++) {
    clock.mockReturnValue(midnight + Math.floor(n / 15) * 3_600_000);
    await post('subscription-requests', { ...wish, email: `${n}@example.com` });
  }
  const used = await allTries();
  expect(await post('subscription-requests', wish)).toBe(503);
  clock.mockRestore();
  expect(await allTries()).toEqual(used);
});

it('stays open when the rows for the forms of the teacher area are used up', async () => {
  await useUp('forms', formRowsADay);
  expect(await post('subscription-requests', wish)).toBe(202);
});

it('takes one link only 5 times a day, also when the rows of the day are used up', async () => {
  await post('subscription-requests', wish);
  const token = tokenIn(sent[0]);
  await useUp('sign-up', signUpRowsADay);
  const answers: number[] = [];
  for (let n = 0; n < 6; n++) answers.push(await post('subscriptions', { token }, { headers: { 'CF-Connecting-IP': `192.0.2.${n}` } }));
  expect(answers).toEqual([...Array(5).fill(201), 423]);
  const before = await allTries();
  expect(await post('subscriptions', { token })).toBe(423);
  expect(await post('subscriptions', { token: 'made.up' })).toBe(410);
  expect(await allTries()).toEqual(before);
});

const pauseLink = `ana-id.${'a'.repeat(32)}`;
/** Ana is on the list, in these segments. */
const onList = (segments: string[], unsubscribed = false) => {
  const before = resendAnswers;
  resendAnswers = (path, method) => {
    const moved = decodeURIComponent(path).split('contacts/ana-id/segments/id of ')[1];
    if (moved) segments = method === 'POST' ? [...segments, moved] : segments.filter((name) => name !== moved);
    if (path === 'segments') return Response.json({ data: ['Parents', 'Paused parents'].map((name) => ({ id: `id of ${name}`, name })), has_more: false });
    if (path === 'contacts/ana-id' && method === 'GET') {
      const changed = sent.filter((each) => each.method === 'PATCH' && each.path === path).at(-1)?.body.properties as { paused_until: string | null } | undefined;
      return Response.json({ id: 'ana-id', unsubscribed, properties: { pause_link: { type: 'string', value: pauseLink }, ...(changed?.paused_until && { paused_until: { type: 'string', value: changed.paused_until } }) } });
    }
    if (path === 'contacts/ana-id/segments') return Response.json({ data: segments.map((name) => ({ id: `id of ${name}` })), has_more: false });
    return before(path, method);
  };
};

it('pauses the emails with the link from an email, and starts them again', async () => {
  onList(['Parents']);
  const until = dateIn(28);
  expect(await post('pauses', { link: pauseLink, until })).toBe(201);
  expect(sent.map(({ method, path, body }) => [method, path, body])).toEqual([
    ['PATCH', 'contacts/ana-id', { properties: { paused_until: until } }], ['POST', 'contacts/ana-id/segments/id%20of%20Paused%20parents', undefined], ['DELETE', 'contacts/ana-id/segments/id%20of%20Parents', undefined],
  ]);
  const before = sent.length;
  expect(await post('pauses', { link: pauseLink }, { method: 'DELETE' })).toBe(204);
  expect(sent.slice(before).map(({ method, path }) => `${method} ${path}`)).toEqual(['PATCH contacts/ana-id', 'POST contacts/ana-id/segments/id%20of%20Parents', 'DELETE contacts/ana-id/segments/id%20of%20Paused%20parents']);
});

it('pauses nobody without their own link or a day that we offer', async () => {
  onList(['Parents']);
  for (const link of [`ana-id.${'b'.repeat(32)}`, `eva-id.${'a'.repeat(32)}`, 'none', '../segments', null]) expect(await post('pauses', { link, until: dateIn(28) })).toBe(410);
  for (const until of [dateIn(0), '2099-01-01', undefined]) expect(await post('pauses', { link: pauseLink, until })).toBe(400);
  expect(sent).toEqual([]);
});

it('limits tries to pause from one connection and with one link', async () => {
  onList(['Parents']);
  const until = dateIn(28);
  const answers: number[] = [];
  for (let n = 0; n < 10; n++) answers.push(await post('pauses', { link: pauseLink, until }));
  const before = await allTries();
  answers.push(await post('pauses', { link: pauseLink, until }));
  expect(answers).toEqual([...Array(10).fill(201), 423]);
  // A link past its limit must not use up everyone's rows.
  expect(await allTries()).toEqual(before);
  const madeUp = { link: `eva-id.${'b'.repeat(32)}`, until };
  for (let n = 10; n < 20; n++) expect(await post('pauses', madeUp)).toBe(410);
  expect(await post('pauses', madeUp)).toBe(429);
  expect(JSON.stringify(await allTries())).not.toMatch(/ana|192\.0/);
});

it('promises no emails to a parent who stopped them all', async () => {
  onList(['Paused parents'], true);
  expect(await post('pauses', { link: pauseLink, until: dateIn(28) })).toBe(409);
  expect(await post('pauses', { link: pauseLink }, { method: 'DELETE' })).toBe(409);
  expect(sent).toEqual([]);
});

it('sets aside rows for a pause only when the link is real', async () => {
  onList(['Parents']);
  const setAside = () => database.env.DB.prepare("SELECT n FROM tries WHERE key LIKE 'sign-up %'").first('n');
  expect(await post('pauses', { link: `ana-id.${'b'.repeat(32)}`, until: dateIn(28) })).toBe(410);
  // Only for counting the try.
  expect(await setAside()).toBe(2);
  expect(await post('pauses', { link: pauseLink, until: dateIn(28) })).toBe(201);
  expect(await setAside()).toBe(7);
});

it('asks Resend about no pause link once the rows of the day are used up', async () => {
  await useUp('sign-up', signUpRowsADay);
  let asked = 0;
  resendAnswers = () => (asked++, new Response('no such contact', { status: 404 }));
  expect(await post('pauses', { link: pauseLink, until: dateIn(28) })).toBe(503);
  expect(await post('pauses', { link: pauseLink }, { method: 'DELETE' })).toBe(503);
  expect(asked).toBe(0);
});

it('lets a parent pause once Resend works again, also after more failed tries than pauses in a day', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  onList(['Parents']);
  const working = resendAnswers;
  resendAnswers = (path, method) => (path === 'segments' ? new Response('down', { status: 500 }) : working(path, method));
  const until = dateIn(28);
  for (let n = 0; n < 11; n++) expect(await post('pauses', { link: pauseLink, ...(n % 2 && { until }) }, { method: n % 2 ? 'POST' : 'DELETE' })).toBe(502);
  resendAnswers = working;
  log.mockRestore();
  expect(await post('pauses', { link: pauseLink, until })).toBe(201);
});

it('refuses a message that is too long', async () => {
  expect(await post('subscription-requests', { ...wish, more: 'x'.repeat(5000) })).toBe(413);
});

it('refuses a message that breaks off', async () => {
  const body = new ReadableStream({ start: (stream) => stream.error(new Error('The connection was lost.')) });
  const request = new Request(`${site}/api/subscription-requests`, { method: 'POST', body, headers: { Origin: site }, duplex: 'half' } as RequestInit);
  expect(await newLessons(request, env, true)).toBe(400);
});

it('says so when Resend has a problem, and logs no address', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const working = resendAnswers;
  resendAnswers = () => new Response('no such address: ana@example.com', { status: 403 });
  // Also after more tries than emails that one address can get, because none went out.
  for (let n = 0; n < 5; n++) expect(await post('subscription-requests', wish)).toBe(502);
  expect(JSON.stringify(log.mock.calls)).not.toContain('ana');
  log.mockRestore();
  resendAnswers = working;
  sent = [];
  expect(await post('subscription-requests', wish)).toBe(202);
  expect(sent).toHaveLength(1);
});

it('stops asking Resend after 10 tries of one link that failed, until the next hour', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const midnight = Math.floor(Date.now() / 86_400_000) * 86_400_000;
  const clock = vi.spyOn(Date, 'now').mockReturnValue(midnight);
  await post('subscription-requests', wish);
  const token = tokenIn(sent[0]);
  const working = resendAnswers;
  let asked = 0;
  resendAnswers = () => (asked++, new Response('down', { status: 500 }));
  for (let n = 0; n < 10; n++) expect(await post('subscriptions', { token })).toBe(502);
  expect(asked).toBe(10);
  const before = await allTries();
  expect(await post('subscriptions', { token })).toBe(429);
  log.mockRestore();
  expect(asked).toBe(10);
  expect(await allTries()).toEqual(before);
  resendAnswers = working;
  clock.mockReturnValue(midnight + 3_600_000);
  const later = await post('subscriptions', { token });
  clock.mockRestore();
  expect(later).toBe(201);
});

it('still logs what Resend answered when the database fails right after', async () => {
  await post('subscription-requests', wish);
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  resendAnswers = () => new Response('wrong key', { status: 403 });
  const working = env;
  const prepare = (query: string) => {
    if (query.startsWith('UPDATE')) throw new Error('The database is down');
    return working.DB.prepare(query);
  };
  env = { ...working, DB: { prepare } as Env['DB'] };
  try {
    expect(await post('subscriptions', { token: tokenIn(sent[0]) })).toBe(502);
    expect(log.mock.calls).toEqual([['Giving back a try:', 'The database is down'], ['New lessons by email:', 'Resend answered 403 to GET segments']]);
  } finally {
    env = working;
    log.mockRestore();
  }
});

it('lets a parent confirm once Resend works again, also after more failed tries than confirms in a day', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  await post('subscription-requests', wish);
  const token = tokenIn(sent[0]);
  const working = resendAnswers;
  resendAnswers = () => new Response('down', { status: 500 });
  for (let n = 0; n < 6; n++) expect(await post('subscriptions', { token })).toBe(502);
  resendAnswers = working;
  log.mockRestore();
  expect(await post('subscriptions', { token })).toBe(201);
});

it('takes one link only 30 times a day while Resend is down', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const clock = vi.spyOn(Date, 'now');
  const midnight = Math.ceil(Date.now() / 86_400_000) * 86_400_000;
  clock.mockReturnValue(midnight);
  await post('subscription-requests', wish);
  const token = tokenIn(sent[0]);
  const working = resendAnswers;
  resendAnswers = () => new Response('down', { status: 500 });
  const answers: number[] = [];
  for (let n = 0; n < 30; n++) {
    clock.mockReturnValue(midnight + Math.floor(n / 10) * 3_600_000);
    answers.push(await post('subscriptions', { token }));
  }
  // In a new hour, where a try that counts would write a new row.
  clock.mockReturnValue(midnight + 3 * 3_600_000);
  const before = await allTries();
  answers.push(await post('subscriptions', { token }));
  resendAnswers = working;
  clock.mockRestore();
  log.mockRestore();
  expect(answers).toEqual([...Array(30).fill(502), 423]);
  expect(await allTries()).toEqual(before);
});

it('is closed until the owner has filled in who answers for the list, and added the key', async () => {
  expect(await post('subscription-requests', wish, { open: false })).toBe(404);
  const { RESEND_API_KEY: _, ...without } = env;
  expect(await newLessons(new Request(`${site}/api/subscription-requests`, { method: 'POST' }), without as Env, true)).toBe(404);
  const contact = '../../src/config/contact';
  vi.resetModules();
  vi.doMock(contact, async (original) => ({ ...(await original<typeof import('../../src/config/contact')>()), lessonEmailsOpen: false }));
  try {
    const { default: closed } = await import('../../src/api/worker');
    expect((await closed.fetch(new Request(`${site}/api/subscription-requests`, { method: 'POST' }), env, {} as never)).status).toBe(404);
  } finally {
    vi.doUnmock(contact);
    vi.resetModules();
  }
  expect(sent).toEqual([]);
});
