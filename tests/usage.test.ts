import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hasAnswered, rememberAnswer } from '../src/usage/asked';
import { isLessonRating, isRating, lessonOpinions, monthOf, recommendScore } from '../src/usage/feedback';
import { addUp, readCounts, resultOf } from '../src/usage/format';

describe('exam results', () => {
  it.each([[8, 8, 'perfect'], [7, 8, 'passed'], [6, 8, 'passed'], [5, 8, 'notPassed'], [5, 6, 'passed'], [4, 6, 'notPassed'], [0, 8, 'notPassed']] as const)(
    '%i of %i is %s', (right, total, result) => expect(resultOf(right, total)).toBe(result));
});

describe('totals', () => {
  it('are zero where nothing is counted yet', () => expect(readCounts('lesson', { started: 3, other: 9 })).toEqual({ started: 3, finished: 0 }));
  it('add up', () => expect(addUp('lesson', [{ started: 3, finished: 1 }, { started: 2, finished: 2 }])).toEqual({ started: 5, finished: 3 }));
  it('add up to zero for no lessons', () => expect(addUp('exam', [])).toEqual({ notPassed: 0, passed: 0, perfect: 0 }));
});

describe('scores from parents and teachers', () => {
  it('are the percent of 9 and 10 less the percent of 0 to 6', () => {
    const rows = [[10, 4], [9, 1], [8, 2], [7, 1], [6, 1], [0, 1]].map(([score, answers]) => ({ score, answers }));
    expect(recommendScore(rows)).toEqual({ answers: 10, likely: 5, between: 3, unlikely: 2, nps: 30 });
    expect(recommendScore([])).toMatchObject({ answers: 0, nps: null });
  });
  it.each([[10, 11, 40, -3], [11, 10, 40, 3], [100, 101, 300, 0]])('round as the database does: %i high and %i low of %i give %i', (high, low, all, nps) => {
    expect(recommendScore([{ score: 10, answers: high }, { score: 0, answers: low }, { score: 8, answers: all - high - low }]).nps).toBe(nps);
  });
  it('belong to the month in the Philippines', () => {
    expect(monthOf(Date.UTC(2026, 11, 31, 15, 59))).toBe('2026-12');
    expect(monthOf(Date.UTC(2026, 11, 31, 16))).toBe('2027-01');
  });
  it.each([[{ who: 'child', score: 5 }], [{ who: 'parent', score: 11 }], [{ who: 'parent', score: 5.5 }], [{ who: 'parent', score: '5' }], [{ who: 'parent' }], [null]])('refuse %j', (sent) => expect(isRating(sent)).toBe(false));
});

describe('answers about a lesson', () => {
  it('put the lowest percent of yes first, and too few to judge last', () => {
    const rows = ([['good', 'yes', 40], ['good', 'no', 10], ['poor', 'yes', 10], ['poor', 'no', 20], ['new', 'no', 2]] as const).map(([lesson, answer, answers]) => ({ lesson, who: 'parent' as const, answer, answers }));
    expect(lessonOpinions([...rows, { lesson: 'good', who: 'teacher', answer: 'yes', answers: 30 }])).toEqual([
      { lesson: 'poor', who: 'parent', yes: 10, no: 20, percent: 33, few: false },
      { lesson: 'good', who: 'parent', yes: 40, no: 10, percent: 80, few: false },
      { lesson: 'good', who: 'teacher', yes: 30, no: 0, percent: 100, few: false },
      { lesson: 'new', who: 'parent', yes: 0, no: 2, percent: 0, few: true },
    ]);
  });
  it.each([[{ lesson: '../exams', who: 'parent', answer: 'yes' }], [{ lesson: 'numbers', who: 'child', answer: 'yes' }], [{ lesson: 'numbers', who: 'parent', answer: 'maybe' }], [{ who: 'parent', answer: 'yes' }], [null]])('refuse %j', (sent) => expect(isLessonRating(sent)).toBe(false));
});

describe('counting', () => {
  const request = vi.fn<typeof fetch>();
  const page = new EventTarget();
  const load = () => import('../src/usage/count');
  beforeEach(() => {
    vi.resetModules();
    request.mockReset().mockResolvedValue(new Response());
    vi.stubGlobal('fetch', request);
    vi.stubGlobal('addEventListener', page.addEventListener.bind(page));
    vi.stubEnv('PROD', true);
    vi.stubEnv('PUBLIC_DEMO', '');
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('sends only which total to add to, without cookies', async () => {
    (await load()).countLesson('count-to-100', 'started');
    expect(request).toHaveBeenCalledOnce();
    const [address, options] = request.mock.calls[0];
    expect(address).toBe('/api/count');
    expect(Object.keys(options!).sort()).toEqual(['body', 'credentials', 'keepalive', 'method']);
    expect(options!.credentials).toBe('omit');
    expect(JSON.parse(options!.body as string)).toEqual({ kind: 'lesson', id: 'count-to-100', total: 'started' });
  });
  it('waits for a connection, then sends once', async () => {
    request.mockRejectedValueOnce(new TypeError('offline'));
    (await load()).countLesson('numbers', 'finished');
    await new Promise((done) => setTimeout(done, 20));
    page.dispatchEvent(new Event('online'));
    page.dispatchEvent(new Event('online'));
    expect(request).toHaveBeenCalledTimes(2);
  });
  it('waits more than a minute if too many came at once, then sends once', async () => {
    const { countLesson } = await load();
    vi.useFakeTimers();
    request.mockResolvedValueOnce(new Response(null, { status: 429 }));
    countLesson('numbers', 'finished');
    await vi.advanceTimersByTimeAsync(59_999);
    page.dispatchEvent(new Event('online'));
    expect(request).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(600_000);
    expect(request).toHaveBeenCalledTimes(2);
    expect(request.mock.calls[1]).toEqual(request.mock.calls[0]);
  });
  it('sends an answer about a lesson with nothing else', async () => {
    (await load()).sendLessonRating({ lesson: 'numbers', who: 'teacher', answer: 'no', name: 'Ana' } as never);
    const [address, options] = request.mock.calls[0];
    expect([address, options!.credentials, JSON.parse(options!.body as string)]).toEqual(['/api/lesson-ratings', 'omit', { lesson: 'numbers', who: 'teacher', answer: 'no' }]);
  });
  it('says after each try if an answer about a lesson arrived', async () => {
    const { sendLessonRating } = await load();
    const tried = vi.fn();
    request.mockResolvedValueOnce(new Response(null, { status: 503 }));
    sendLessonRating({ lesson: 'numbers', who: 'parent', answer: 'no' }, tried);
    await new Promise((done) => setTimeout(done, 20));
    request.mockRejectedValueOnce(new TypeError('offline'));
    sendLessonRating({ lesson: 'numbers', who: 'parent', answer: 'no' }, tried);
    await new Promise((done) => setTimeout(done, 20));
    expect(tried.mock.calls).toEqual([[false], [false]]);
    page.dispatchEvent(new Event('online'));
    await new Promise((done) => setTimeout(done, 20));
    expect(tried.mock.calls).toEqual([[false], [false], [true]]);
  });
  it('neither sends again nor calls lost what failed because they left the page', async () => {
    const { sendLessonRating } = await load();
    const tried = vi.fn();
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    request.mockRejectedValue(new TypeError('left'));
    // The browser says that it failed just before they leave, or after.
    sendLessonRating({ lesson: 'numbers', who: 'parent', answer: 'yes' }, tried);
    await new Promise((done) => setImmediate(done));
    sendLessonRating({ lesson: 'letters', who: 'parent', answer: 'yes' }, tried);
    page.dispatchEvent(new Event('pagehide'));
    await new Promise((done) => setImmediate(done));
    await vi.runAllTimersAsync();
    const sent = request.mock.calls.length;
    page.dispatchEvent(new Event('online'));
    expect(request).toHaveBeenCalledTimes(sent);
    expect(tried).not.toHaveBeenCalled();
  });
  it('sends again at once when the connection is back right after a failure', async () => {
    const { sendLessonRating } = await load();
    const tried = vi.fn();
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    request.mockRejectedValueOnce(new TypeError('offline'));
    sendLessonRating({ lesson: 'numbers', who: 'parent', answer: 'yes' }, tried);
    await new Promise((done) => setImmediate(done));
    page.dispatchEvent(new Event('online'));
    expect(request).toHaveBeenCalledTimes(2);
    await new Promise((done) => setImmediate(done));
    await vi.runAllTimersAsync();
    expect(tried.mock.calls).toEqual([[true]]);
  });
  it('sends a score with nothing else, and says if it arrived', async () => {
    const { sendRating } = await load();
    expect(await sendRating({ who: 'parent', score: 9, name: 'Ana' } as never)).toBe(true);
    const [address, options] = request.mock.calls[0];
    expect([address, options!.credentials, JSON.parse(options!.body as string)]).toEqual(['/api/ratings', 'omit', { who: 'parent', score: 9 }]);
    expect(options!.signal).toBeInstanceOf(AbortSignal);
    request.mockResolvedValueOnce(new Response(null, { status: 500 }));
    expect(await sendRating({ who: 'parent', score: 9 })).toBe(false);
    request.mockRejectedValueOnce(new TypeError('offline'));
    expect(await sendRating({ who: 'parent', score: 9 })).toBe(false);
  });
  it.each([['in the preview', () => vi.stubEnv('PUBLIC_DEMO', '1')], ['while developing', () => vi.stubEnv('PROD', false)]])('sends nothing %s', async (_, set) => {
    set();
    const { countLesson, sendLessonRating } = await load();
    const tried = vi.fn();
    countLesson('count-to-100', 'started');
    sendLessonRating({ lesson: 'numbers', who: 'parent', answer: 'yes' }, tried);
    expect(request).not.toHaveBeenCalled();
    expect(tried.mock.calls).toEqual([[false]]);
  });
});

describe('lessons that someone rated', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('are forgotten if the answer was lost, but not if another one arrived', () => {
    const saved = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => saved.set(k, v) });
    rememberAnswer('numbers');
    expect(hasAnswered('numbers')).toBe(true);
    rememberAnswer('numbers', false);
    expect(hasAnswered('numbers')).toBe(false);
    rememberAnswer('numbers');
    rememberAnswer('numbers', true);
    rememberAnswer('numbers', false);
    expect(hasAnswered('numbers')).toBe(true);
    expect(saved.get('rated-lessons')).toBe('numbers');
  });
});
