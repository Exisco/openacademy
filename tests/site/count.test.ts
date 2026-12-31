/** Runs the counting code with Cloudflare's own server and a new, empty database on this computer. */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { getPlatformProxy, unstable_startWorker } from 'wrangler';
import { isDayFull, rowsADay } from '../../src/api/limits';
import type { Env } from '../../src/api/worker';
import { drawExam } from '../../src/exams/drawing';
import type { ExamKey } from '../../src/exams/key';
import { monthOf } from '../../src/usage/feedback';

// A slow computer can need more than Vitest's usual 5 seconds. A test that is cut off keeps writing, which locks the database for the next ones.
vi.setConfig({ testTimeout: 60_000 });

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
const columns = {
  lesson_counts: 'id, started, finished',
  exam_counts: 'id, not_passed, passed, perfect',
  exam_results: 'exam, edition, lesson, before, right, total, tries',
  answer_results: 'exam, question, lesson, first, choice, times',
  feedback_scores: 'month, who, score, answers',
  lesson_ratings: 'lesson, who, answer, answers',
};
const rows = async (table: keyof typeof columns) =>
  (await database.env.DB.prepare(`SELECT ${columns[table]} FROM ${table} ORDER BY 1, 2, 3`).all()).results;
beforeEach(() => database.env.DB.exec('DELETE FROM lesson_counts; DELETE FROM exam_counts; DELETE FROM exam_results; DELETE FROM answer_results; DELETE FROM feedback_scores; DELETE FROM lesson_ratings; DELETE FROM tries'));

const [lesson] = readdirSync('dist/lessons', { withFileTypes: true }).filter((f) => f.isDirectory()).map((f) => f.name);
/** Each message comes from a connection of its own unless a test names one, so the tests don't reach the limit. */
let connections = 0;
const send = (body: string, { headers, ...options }: Omit<RequestInit, 'headers'> & { headers?: Record<string, string> } = {}, address = '/api/count') =>
  fetch(new URL(address, site), { method: 'POST', body, headers: { 'CF-Connecting-IP': `2001:db8:${(++connections).toString(16)}::1`, ...(headers ?? { Origin: site.origin }) }, ...options });
const add = (kind: string, id: string, total: string) => send(JSON.stringify({ kind, id, total }));

it('a lesson adds 1 to one total, and nothing else is kept', async () => {
  const { status, headers } = await add('lesson', lesson, 'started');
  expect(status).toBe(204);
  expect(headers.get('set-cookie')).toBeNull();
  expect(headers.get('cache-control')).toBe('no-store');
  expect((await add('lesson', lesson, 'finished')).status).toBe(204);
  expect(await rows('lesson_counts')).toEqual([{ id: lesson, started: 1, finished: 1 }]);
  expect(await rows('exam_counts')).toEqual([]);
});

it('tries at the same moment all count', async () => {
  await Promise.all(Array.from({ length: 20 }, () => add('lesson', lesson, 'started')));
  expect(await rows('lesson_counts')).toEqual([{ id: lesson, started: 20, finished: 0 }]);
});

it.each([
  ['a lesson that does not exist', { kind: 'lesson', id: 'no-such-lesson', total: 'started' }, 404],
  ['an address in place of a lesson', { kind: 'lesson', id: '../exams', total: 'started' }, 400],
  ['a total of an exam', { kind: 'lesson', id: lesson, total: 'perfect' }, 400],
  ['an exam, which has its own address', { kind: 'exam', id: lesson, total: 'perfect' }, 400],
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
  for (const headers of [{ Origin: 'https://example.com' }, { Origin: 'null' }, {} as Record<string, string>]) expect((await send(body, { headers })).status).toBe(403);
  expect((await send('started')).status).toBe(400);
  // Opened as a link, which must reach our code and not the "page not found" page.
  const opened = await fetch(new URL('/api/count', site), { headers: { 'Sec-Fetch-Mode': 'navigate' } });
  expect([opened.status, await opened.text()]).toEqual([405, '']);
  expect((await fetch(new URL('/api/drafts', site))).status).toBe(404);
  expect(await rows('lesson_counts')).toEqual([]);
});

describe('floods', () => {
  const from = (address: string, browser: string, body: string, to?: string) =>
    send(body, { headers: { Origin: site.origin, 'CF-Connecting-IP': address, 'User-Agent': browser } }, to);
  const started = JSON.stringify({ kind: 'lesson', id: lesson, total: 'started' });
  /** Sends text that isn't JSON, which shows that refused messages count too. The limits start again each minute, so this waits for one that lasts. */
  async function flood(address: string, times: number, browser: (i: number) => string) {
    const left = 60_000 - (Date.now() % 60_000);
    if (left < 20_000) await new Promise((done) => setTimeout(done, left + 100));
    const answers = await Promise.all(Array.from({ length: times }, (_, i) => from(address, browser(i), 'x')));
    return answers.filter(({ status }) => status === 400).length;
  }

  it('from one kind of browser on a connection stop at 120 a minute, while others go on', async () => {
    expect(await flood('203.0.113.7', 400, () => 'A')).toBe(120);
    expect((await from('203.0.113.7', 'A', started)).status).toBe(429);
    expect((await from('203.0.113.7', 'B', started)).status).toBe(204);
    expect((await from('203.0.113.8', 'A', started)).status).toBe(204);
    // Each kind of message has limits of its own.
    expect((await from('203.0.113.7', 'A', 'x', '/api/exam')).status).toBe(400);
    expect(await rows('lesson_counts')).toEqual([{ id: lesson, started: 2, finished: 0 }]);
  });

  it('from one connection stop at 300 a minute, whatever browser they name', async () => {
    expect(await flood('203.0.113.9', 320, (i) => `made up ${i}`)).toBe(300);
    expect((await from('203.0.113.9', 'another', started)).status).toBe(429);
  });

  it.each(['/api/count', '/api/exam', '/api/lesson-ratings', '/api/ratings'])('of text are not read at %s', async (address) => {
    expect((await send('x'.repeat(5000), {}, address)).status).toBe(400);
    expect((await send('x'.repeat(5001), {}, address)).status).toBe(413);
    expect((await send('é'.repeat(2501), {}, address)).status).toBe(413);
  });

  it('from everywhere stop before they use up the database for the day', async () => {
    const today = Math.floor(Date.now() / 86_400_000);
    const room = (left: number) => database.env.DB.prepare('INSERT OR REPLACE INTO tries (key, n, ends_at) VALUES (?, ?, ?)').bind(`rows ${today}`, rowsADay - left, (today + 1) * 86_400_000).run();
    await room(2);
    expect((await send(started)).status).toBe(204);
    expect((await send(started)).status).toBe(503);
    expect(await rows('lesson_counts')).toEqual([{ id: lesson, started: 1, finished: 0 }]);
    await room(2);
    const rating = JSON.stringify({ who: 'parent', score: 9 });
    expect((await send(rating, {}, '/api/ratings')).status).toBe(201);
    expect((await send(rating, {}, '/api/ratings')).status).toBe(503);
    expect(await rows('feedback_scores')).toMatchObject([{ score: 9, answers: 1 }]);
    await room(2);
    const opinion = JSON.stringify({ lesson, who: 'parent', answer: 'yes' });
    expect((await send(opinion, {}, '/api/lesson-ratings')).status).toBe(201);
    expect((await send(opinion, {}, '/api/lesson-ratings')).status).toBe(503);
    expect(await rows('lesson_ratings')).toMatchObject([{ answers: 1 }]);
    // The next day starts again.
    expect(await isDayFull(database.env as Env, 1, (today + 1) * 86_400_000)).toBe(false);
  });
});

describe('a score from a parent or teacher', () => {
  const rate = (sent: unknown) => send(JSON.stringify(sent), {}, '/api/ratings');

  it('adds 1 to a total for the month, and nothing else is kept', async () => {
    const before = monthOf(Date.now());
    const [first] = await Promise.all([rate({ who: 'parent', score: 9, name: 'Ana' }), rate({ who: 'parent', score: 9 }), rate({ who: 'teacher', score: 0 })]);
    expect([first.status, first.headers.get('set-cookie')]).toEqual([201, null]);
    const kept = await rows('feedback_scores');
    // A new month may start while this runs.
    if (before === monthOf(Date.now())) expect(kept).toEqual([{ month: before, who: 'parent', score: 9, answers: 2 }, { month: before, who: 'teacher', score: 0, answers: 1 }]);
  });

  it.each([[{ who: 'child', score: 9 }], [{ who: 'parent', score: 11 }], [{ who: 'parent', score: -1 }], [{ who: 'parent', score: '9' }], [null], [{ who: 'parent', score: 9, more: 'a'.repeat(200) }]])('refuses %j', async (sent) => {
    expect((await rate(sent)).status).toBe(400);
    expect(await rows('feedback_scores')).toEqual([]);
  });

  it('gives the scores to nobody', async () => {
    await rate({ who: 'parent', score: 9 });
    const answer = await fetch(new URL('/api/ratings', site));
    expect([answer.status, answer.headers.get('allow'), await answer.text()]).toEqual([405, 'POST', '']);
  });
});

describe('an answer about a lesson', () => {
  const rate = (sent: unknown) => send(JSON.stringify(sent), {}, '/api/lesson-ratings');

  it('adds 1 to a total for that lesson, and nothing else is kept', async () => {
    const [first] = await Promise.all([rate({ lesson, who: 'parent', answer: 'yes', name: 'Ana' }), rate({ lesson, who: 'parent', answer: 'yes' }), rate({ lesson, who: 'teacher', answer: 'no' })]);
    expect([first.status, first.headers.get('set-cookie')]).toEqual([201, null]);
    expect(await rows('lesson_ratings')).toEqual([{ lesson, who: 'parent', answer: 'yes', answers: 2 }, { lesson, who: 'teacher', answer: 'no', answers: 1 }]);
    expect(await rows('feedback_scores')).toEqual([]);
  });

  it.each([[{ lesson: 'no-such-lesson', who: 'parent', answer: 'yes' }, 404], [{ lesson: '../exams', who: 'parent', answer: 'yes' }, 400], [{ lesson, who: 'child', answer: 'yes' }, 400], [{ lesson, who: 'parent', answer: 'maybe' }, 400], [null, 400]])('refuses %j', async (sent, status) => {
    expect((await rate(sent)).status).toBe(status);
    expect(await rows('lesson_ratings')).toEqual([]);
  });

  it('is given to nobody', async () => {
    const answer = await fetch(new URL('/api/lesson-ratings', site));
    expect([answer.status, answer.headers.get('allow'), await answer.text()]).toEqual([405, 'POST', '']);
  });
});

describe('a finished exam', () => {
  const keyOf = (id: string): ExamKey => JSON.parse(readFileSync(`dist/exams/${id}/key.json`, 'utf8'));
  const exams = readdirSync('dist/exams', { withFileTypes: true }).filter((f) => f.isDirectory()).map((f) => f.name);
  const exam = exams.find((id) => keyOf(id).each)!;
  const mixed = exams.find((id) => keyOf(id).lessons.length > 1)!;
  /** A try the page could send: the first questions of each concept, all answered right. */
  const tryOf = (id: string, change: object = {}) => {
    const { edition, each, lessons, questions } = keyOf(id);
    const asked = questions.flatMap((q, place) => (questions.slice(0, place).filter((o) => o.concept === q.concept).length < (each ?? Infinity) ? [place] : []));
    return { exam: id, edition, lessons: lessons.map(() => 'finished'), before: null as number | null, answers: asked.map((place): [number, number | null] => [place, questions[place].right]), ...change };
  };
  const finish = (sent: unknown) => send(JSON.stringify(sent), {}, '/api/exam');

  it('is split into totals, and tries that went the same way share them', async () => {
    const sent = tryOf(exam);
    const { edition, questions } = keyOf(exam);
    const total = sent.answers.length;
    for (let i = 0; i < 2; i++) expect((await finish({ ...sent, name: 'Ana' })).status).toBe(204);
    expect(await rows('exam_counts')).toEqual([{ id: exam, not_passed: 0, passed: 0, perfect: 2 }]);
    expect(await rows('exam_results')).toEqual([{ exam, edition, lesson: 'finished', before: -1, right: total, total, tries: 2 }]);
    const kept = await rows('answer_results');
    expect(kept).toHaveLength(total);
    for (const [place, choice] of sent.answers) expect(kept).toContainEqual({ exam, question: questions[place].id, lesson: 'finished', first: 1, choice, times: 2 });
  });

  it('is accepted whichever questions were drawn, for every lesson', async () => {
    for (const id of exams.filter((e) => keyOf(e).each)) {
      const { each, questions } = keyOf(id);
      const hard = [...readFileSync(`dist/exams/${id}/index.html`, 'utf8').matchAll(/data-level="(easy|hard)"/g)].map((m) => m[1] === 'hard');
      expect(hard).toHaveLength(questions.length);
      const concepts = [...new Set(questions.map((q) => q.concept))].map((c) => questions.flatMap((q, place) => (q.concept === c ? [place] : [])));
      const answers = drawExam(concepts, each!, [], hard).map((place) => [place, questions[place].right]);
      expect([id, (await finish(tryOf(id, { answers }))).status]).toEqual([id, 204]);
    }
  });

  it('sets aside as many of the day\'s rows as it writes', async () => {
    const sent = tryOf(exam);
    expect((await finish(sent)).status).toBe(204);
    const { results: [{ n }] } = await database.env.DB.prepare('SELECT n FROM tries').all<{ n: number }>();
    const written = (await Promise.all(['exam_counts', 'exam_results', 'answer_results'].map((table) => rows(table as keyof typeof columns)))).flat().length;
    expect(n).toBe(written + 1);
    await database.env.DB.prepare('UPDATE tries SET n = ?').bind(rowsADay - n + 1).run();
    expect((await finish(sent)).status).toBe(503);
    expect(await rows('exam_counts')).toMatchObject([{ perfect: 1 }]);
  });

  it('keeps a later try, a wrong answer and a missing answer apart', async () => {
    const sent = tryOf(exam, { before: 3, lessons: ['none'] });
    const { questions } = keyOf(exam);
    const [[a], [b]] = sent.answers;
    sent.answers[0][1] = questions[a].right === 0 ? 1 : 0;
    sent.answers[1][1] = null;
    expect((await finish(sent)).status).toBe(204);
    const total = sent.answers.length;
    expect(await rows('exam_results')).toMatchObject([{ lesson: 'none', before: 3, right: total - 2, total, tries: 1 }]);
    const kept = await rows('answer_results');
    expect(kept).toContainEqual({ exam, question: questions[a].id, lesson: 'none', first: 0, choice: sent.answers[0][1], times: 1 });
    expect(kept).toContainEqual({ exam, question: questions[b].id, lesson: 'none', first: 0, choice: -1, times: 1 });
  });

  it('on several lessons ties each question to its own lesson', async () => {
    const { lessons, questions } = keyOf(mixed);
    expect((await finish(tryOf(mixed, { lessons: lessons.map((_, i) => (i ? 'none' : 'finished')) }))).status).toBe(204);
    expect(await rows('exam_results')).toMatchObject([{ lesson: 'opened' }]);
    const kept = await rows('answer_results');
    for (const q of questions) expect(kept).toContainEqual(expect.objectContaining({ question: q.id, lesson: q.lesson ? 'none' : 'finished' }));
  });

  it.each<[string, () => unknown, number]>([
    ['an exam that does not exist', () => tryOf(exam, { exam: 'no-such-exam' }), 404],
    ['an address in place of an exam', () => tryOf(exam, { exam: '../lessons' }), 400],
    ['an older wording', () => tryOf(exam, { edition: '000000000000' }), 409],
    ['no answers', () => tryOf(exam, { answers: [] }), 400],
    ['only empty answers', () => tryOf(exam, { answers: tryOf(exam).answers.map(([place]) => [place, null]) }), 400],
    ['too few questions', () => tryOf(exam, { answers: tryOf(exam).answers.slice(1) }), 400],
    ['the same question twice', () => tryOf(exam, { answers: tryOf(exam).answers.map((_, __, all) => all[0]) }), 400],
    ['a question that is not there', () => tryOf(exam, { answers: [[999, 0], ...tryOf(exam).answers.slice(1)] }), 400],
    ['a choice that is not there', () => tryOf(exam, { answers: tryOf(exam).answers.map(([place]) => [place, 9]) }), 400],
    ['a made-up lesson state', () => tryOf(exam, { lessons: ['constructor'] }), 400],
    ['more right before than there are questions', () => tryOf(exam, { before: 99 }), 400],
    ['marks before that were left out', () => ({ ...tryOf(exam), before: undefined }), 400],
    ['nothing', () => null, 400],
  ])('is refused with %s', async (_, sent, status) => {
    expect((await finish(sent())).status).toBe(status);
    for (const table of ['exam_counts', 'exam_results', 'answer_results'] as const) expect(await rows(table)).toEqual([]);
  });
});
