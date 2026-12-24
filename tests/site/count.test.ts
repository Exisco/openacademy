/** Runs the counting code with Cloudflare's own server and a new, empty database on this computer. */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { getPlatformProxy, unstable_startWorker } from 'wrangler';
import type { Env } from '../../src/api/worker';

const state = mkdtempSync(join(tmpdir(), 'openacademy-'));
let server: Awaited<ReturnType<typeof unstable_startWorker>>;
let database: Awaited<ReturnType<typeof getPlatformProxy<Pick<Env, 'DB'>>>>;
let site: URL;
beforeAll(async () => {
  execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'openacademy', '--local', '--persist-to', state], { stdio: 'pipe' });
  server = await unstable_startWorker({ config: 'wrangler.jsonc', dev: { server: { port: 0 }, inspector: false, logLevel: 'error', persist: state } });
  site = await server.url;
  database = await getPlatformProxy({ configPath: 'wrangler.jsonc', persist: { path: join(state, 'v3') } });
}, 60_000);
afterAll(async () => {
  await server?.dispose();
  await database?.dispose();
  rmSync(state, { recursive: true, force: true });
});

// Columns are named, because scripts/test-undo.mjs runs these tests on a newer database that may have more of them.
const columns = { lesson_counts: 'id, started, finished', exam_counts: 'id, not_passed, passed, perfect' };
const rows = async (table: keyof typeof columns) =>
  (await database.env.DB.prepare(`SELECT ${columns[table]} FROM ${table} ORDER BY id`).all()).results;
beforeEach(() => database.env.DB.exec('DELETE FROM lesson_counts; DELETE FROM exam_counts'));

const [exam] = readdirSync('dist/exams', { withFileTypes: true }).filter((f) => f.isDirectory()).map((f) => f.name);
const [lesson] = readdirSync('dist/lessons', { withFileTypes: true }).filter((f) => f.isDirectory()).map((f) => f.name);
const send = (body: string, options: RequestInit = {}) =>
  fetch(new URL('/api/count', site), { method: 'POST', body, headers: { Origin: site.origin }, ...options });
const add = (kind: string, id: string, total: string) => send(JSON.stringify({ kind, id, total }));

it('a finished exam adds 1 to one total, and nothing else is kept', async () => {
  const { status, headers } = await add('exam', exam, 'passed');
  expect(status).toBe(204);
  expect(headers.get('set-cookie')).toBeNull();
  expect(headers.get('cache-control')).toBe('no-store');
  expect(await rows('exam_counts')).toEqual([{ id: exam, not_passed: 0, passed: 1, perfect: 0 }]);
  expect(await rows('lesson_counts')).toEqual([]);
});

it('every total can be added to', async () => {
  for (const total of ['notPassed', 'passed', 'perfect']) expect((await add('exam', exam, total)).status).toBe(204);
  for (const total of ['started', 'finished']) expect((await add('lesson', lesson, total)).status).toBe(204);
  expect(await rows('exam_counts')).toEqual([{ id: exam, not_passed: 1, passed: 1, perfect: 1 }]);
  expect(await rows('lesson_counts')).toEqual([{ id: lesson, started: 1, finished: 1 }]);
});

it('tries at the same moment all count', async () => {
  await Promise.all(Array.from({ length: 20 }, () => add('lesson', lesson, 'started')));
  expect(await rows('lesson_counts')).toEqual([{ id: lesson, started: 20, finished: 0 }]);
});

it.each([
  ['a lesson that does not exist', { kind: 'lesson', id: 'no-such-lesson', total: 'started' }, 404],
  ['an address in place of a lesson', { kind: 'lesson', id: '../exams', total: 'started' }, 400],
  ['a total of the other kind', { kind: 'lesson', id: lesson, total: 'perfect' }, 400],
  ['a total that every object has', { kind: 'lesson', id: lesson, total: 'constructor' }, 400],
  ['a kind that every object has', { kind: 'constructor', id: lesson, total: 'started' }, 400],
  ['SQL', { kind: 'lesson', id: lesson, total: 'started = 100, started' }, 400],
  ['nothing', null, 400],
])('refuses %s', async (_, body, status) => {
  expect((await send(JSON.stringify(body))).status).toBe(status);
  expect(await rows('lesson_counts')).toEqual([]);
  expect(await rows('exam_counts')).toEqual([]);
});

it('ignores anything sent beside the total', async () => {
  await send(JSON.stringify({ kind: 'lesson', id: lesson, total: 'started', n: 100, name: 'Ana' }));
  expect(await rows('lesson_counts')).toEqual([{ id: lesson, started: 1, finished: 0 }]);
});

it('refuses other sites, other methods and text that is not JSON', async () => {
  const body = JSON.stringify({ kind: 'lesson', id: lesson, total: 'started' });
  for (const headers of [{ Origin: 'https://example.com' }, { Origin: 'null' }, undefined]) expect((await send(body, { headers })).status).toBe(403);
  expect((await send('started')).status).toBe(400);
  // Opened as a link, which must reach our code and not the "can't find that page" page.
  const opened = await fetch(new URL('/api/count', site), { headers: { 'Sec-Fetch-Mode': 'navigate' } });
  expect([opened.status, await opened.text()]).toEqual([405, '']);
  expect((await fetch(new URL('/api/drafts', site))).status).toBe(404);
  expect(await rows('lesson_counts')).toEqual([]);
});
