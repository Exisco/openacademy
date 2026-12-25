import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getPlannedLesson } from '../src/curriculum/catalogue';
import { clearMemory, hasMemory, lessonSince, loadMarks, rememberLesson, saveMarks } from '../src/exams/device-memory';
import { examKey } from '../src/exams/key';
import { beforeOf, compare, difference, group, overall, questionResult, together, verdict, type AnswerRow, type ResultRow } from '../src/usage/results';

describe('what a device remembers', () => {
  const saved = new Map<string, string>();
  beforeEach(() => {
    saved.clear();
    vi.useFakeTimers({ now: 1000 });
    vi.stubGlobal('localStorage', { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => saved.set(k, v), removeItem: (k: string) => saved.delete(k) });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  const later = (act: () => void) => {
    vi.advanceTimersByTime(1000);
    act();
  };

  it('tells how far a lesson was read before a first try', () => {
    expect(lessonSince('a')).toBe('none');
    later(() => rememberLesson('a', 'opened'));
    expect([lessonSince('a'), lessonSince('b')]).toEqual(['opened', 'none']);
    later(() => rememberLesson('a', 'finished'));
    expect(lessonSince('a')).toBe('finished');
  });
  it('counts only reading since the last try after that', () => {
    rememberLesson('a', 'finished');
    later(() => saveMarks('exam', { right: 3, total: 8 }));
    expect(lessonSince('a', loadMarks().exam)).toBe('none');
    later(() => rememberLesson('a', 'opened'));
    expect(lessonSince('a', loadMarks().exam)).toBe('opened');
  });
  it('is cleared all at once', () => {
    rememberLesson('a', 'opened');
    expect(hasMemory()).toBe(true);
    clearMemory();
    expect([hasMemory(), lessonSince('a')]).toEqual([false, 'none']);
  });
  it.each(['[]', '{"a":5}', 'broken'])('copes with damaged storage: %s', (value) => {
    saved.set('lessons-read', value);
    expect(lessonSince('a')).toBe('none');
    rememberLesson('a', 'opened');
    expect(lessonSince('a')).toBe('opened');
  });
});

describe('one try', () => {
  it('compares marks from tries of different lengths', () =>
    expect([beforeOf(undefined, 8), beforeOf({ right: 3, total: 8 }, 8), beforeOf({ right: 3, total: 6 }, 8)]).toEqual([null, 3, 4]));
  it('puts several lessons together', () =>
    expect([together(['finished', 'finished']), together(['none', 'none']), together(['none', 'finished'])]).toEqual(['finished', 'none', 'opened']));
});

describe('an exam key', () => {
  const plan = getPlannedLesson('count-to-100');
  const make = (why: string, part: string, ask = 'What comes after 1?') =>
    examKey({ plans: [plan], each: 1, concepts: [{ name: 'A', plan, questions: [{ ask, choices: ['2', '3'], answer: '3', why }] }] }, [{ plan, parts: { learn: part } as never }]);
  it('gets a new edition when the exam or the lesson changes', () =>
    expect(new Set([make('x', 'y'), make('z', 'y'), make('x', 'z')].map((k) => k.edition)).size).toBe(3));
  it('keeps a question\'s ID until the question changes', () => {
    const [a, b, c] = [make('x', 'y'), make('z', 'z'), make('x', 'y', 'What?')].map((k) => k.questions[0]);
    expect(a).toEqual(b);
    expect(a.id).not.toBe(c.id);
    expect(a.right).toBe(1);
  });
});

describe('the report', () => {
  const row = (lesson: ResultRow['lesson'], before: number, right: number, tries: number): ResultRow => ({ exam: 'e', edition: '1', lesson, before, right, total: 10, tries });

  it('averages totals as if each try were listed', () => {
    const { tries, mean, variance } = group([[2, 1], [4, 3], [6, 1]]);
    expect([tries, mean]).toEqual([5, 4]);
    expect(variance).toBeCloseTo(2);
  });
  it('compares first tries by marks, and later tries by points gained', () => {
    const { first, later } = compare([row('none', -1, 4, 50), row('none', -1, 6, 50), row('finished', -1, 7, 50), row('finished', -1, 9, 50), row('none', 5, 5, 40), row('finished', 5, 8, 40)]);
    expect([first.none.mean, first.finished.mean, first.difference!.points]).toEqual([50, 80, 30]);
    expect(first.difference!.margin).toBeCloseTo(1.96 * Math.sqrt((2 * 100 * 100) / 99 / 100), 5);
    expect(later.difference!.points).toBeCloseTo(30);
  });
  it('says nothing from a few tries, and calls a small difference unclear', () => {
    expect(verdict(difference(group([[100, 29]]), group([[0, 500]])))).toBe('too few tries');
    const mixed = (right: number) => group([[0, 100 - right], [100, right]]);
    expect(verdict(difference(mixed(52), mixed(50)))).toBe('no clear difference');
    expect(verdict(difference(mixed(80), mixed(50)))).toBe('higher');
    expect(verdict(difference(mixed(50), mixed(80)))).toBe('lower');
  });
  it('is not fooled when the lesson of an easy exam is read more', () => {
    // Reading changes nothing in either exam, but most readers took the easy one.
    const easy = compare([row('none', -1, 9, 30), row('finished', -1, 9, 300)]).first;
    const hard = compare([row('none', -1, 3, 300), row('finished', -1, 3, 30)]).first;
    expect(overall([easy, hard])!.points).toBeCloseTo(0);
    expect(overall([])).toBeNull();
  });
  it('finds a wrong choice that beats the right one, in first tries only', () => {
    const answer = (choice: number, times: number, first = 1): AnswerRow => ({ exam: 'e', question: 'q', lesson: 'none', first, choice, times });
    const { all, wrong } = questionResult([answer(0, 10), answer(2, 25), answer(-1, 5), answer(0, 99, 0)], 0);
    expect([all.tries, all.mean]).toEqual([40, 25]);
    expect(wrong).toEqual({ choice: 2, times: 25, beatsRight: true });
  });
});
