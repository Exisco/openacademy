import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
    await new Promise((done) => setTimeout(done));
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
  it.each([['in the preview', () => vi.stubEnv('PUBLIC_DEMO', '1')], ['while developing', () => vi.stubEnv('PROD', false)]])('sends nothing %s', async (_, set) => {
    set();
    (await load()).countLesson('count-to-100', 'started');
    expect(request).not.toHaveBeenCalled();
  });
});
