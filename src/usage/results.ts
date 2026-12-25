/**
 * How finished exams went, and how much of the lesson came first. The page sends one try, and
 * src/api/exam.ts splits it into totals. /what-we-count/ tells families what is kept.
 */

/**
 * How far a device got in a lesson before its first try, or since its last one. `opened` includes
 * reading the full page, because only step by step can tell that a child reached the end.
 */
export const lessonStates = ['none', 'opened', 'finished'] as const;
export type LessonState = (typeof lessonStates)[number];

/** One finished try, as the page sends it. */
export interface Try {
  exam: string;
  edition: string;
  /** One for each lesson in the exam's key. */
  lessons: LessonState[];
  /** Right answers in this device's last try, or null for a first try. */
  before: number | null;
  /** Each question asked, by its place on the page, and the choice, or null for no answer. */
  answers: [place: number, choice: number | null][];
}

/** For an exam on several lessons. */
export const together = (states: LessonState[]): LessonState =>
  states.every((s) => s === 'finished') ? 'finished' : states.every((s) => s === 'none') ? 'none' : 'opened';

/** The last try's marks, as if it had asked as many questions as this one. */
export const beforeOf = (marks: { right: number; total: number } | undefined, total: number) =>
  marks ? Math.round((marks.right / marks.total) * total) : null;

/** A row of each table in migrations/0002_exam_results.sql. */
export interface ResultRow { exam: string; edition: string; lesson: LessonState; before: number; right: number; total: number; tries: number }
export interface AnswerRow { exam: string; question: string; lesson: LessonState; first: number; choice: number; times: number }

/** Below this many on either side, a difference is mostly luck. */
export const enough = 30;

export interface Group { tries: number; mean: number; variance: number }

/** Averages values that each happened some number of times. */
export function group(values: [value: number, times: number][]): Group {
  const tries = values.reduce((n, [, times]) => n + times, 0);
  const mean = tries ? values.reduce((sum, [v, times]) => sum + v * times, 0) / tries : 0;
  const squares = values.reduce((sum, [v, times]) => sum + (v - mean) ** 2 * times, 0);
  return { tries, mean, variance: tries > 1 ? squares / (tries - 1) : 0 };
}

/** `margin` is half of the 95% range around the difference. */
export interface Difference { points: number; margin: number }

/** How much higher `a` is than `b`, or null when there are too few tries to say. */
export function difference(a: Group, b: Group): Difference | null {
  if (a.tries < enough || b.tries < enough) return null;
  return { points: a.mean - b.mean, margin: 1.96 * Math.sqrt(a.variance / a.tries + b.variance / b.tries) };
}

export const verdict = (d: Difference | null) =>
  !d ? 'too few tries' : d.points > d.margin ? 'higher' : d.points < -d.margin ? 'lower' : 'no clear difference';

const percent = (rows: ResultRow[], value: (r: ResultRow) => number) => group(rows.map((r) => [(value(r) / r.total) * 100, r.tries]));

/** First tries: percent right. Later tries: percentage points gained since the last try. */
export function compare(rows: ResultRow[]) {
  const by = (from: ResultRow[], value: (r: ResultRow) => number) => {
    const [none, opened, finished] = lessonStates.map((state) => percent(from.filter((r) => r.lesson === state), value));
    return { none, opened, finished, difference: difference(finished, none) };
  };
  return {
    first: by(rows.filter((r) => r.before < 0), (r) => r.right),
    later: by(rows.filter((r) => r.before >= 0), (r) => r.right - r.before),
  };
}

/**
 * One difference for many exams. Each exam is compared with itself first, so that easy exams
 * whose lessons are read more often don't look like lessons that work.
 */
export function overall(pairs: { none: Group; finished: Group; difference: Difference | null }[]): Difference | null {
  const known = pairs.flatMap(({ none, finished, difference: d }) => (d ? [{ d, weight: (none.tries * finished.tries) / (none.tries + finished.tries) }] : []));
  const all = known.reduce((sum, k) => sum + k.weight, 0);
  if (!all) return null;
  return {
    points: known.reduce((sum, { d, weight }) => sum + d.points * weight, 0) / all,
    margin: Math.sqrt(known.reduce((sum, { d, weight }) => sum + (d.margin * weight) ** 2, 0)) / all,
  };
}

/** One question's answers in first tries. */
export function questionResult(rows: AnswerRow[], right: number) {
  const first = rows.filter((r) => r.first === 1);
  const marks = (from: AnswerRow[]) => group(from.map((r) => [r.choice === right ? 100 : 0, r.times]));
  const none = marks(first.filter((r) => r.lesson === 'none'));
  const finished = marks(first.filter((r) => r.lesson === 'finished'));
  const picked = new Map<number, number>();
  for (const r of first) picked.set(r.choice, (picked.get(r.choice) ?? 0) + r.times);
  const [wrong] = [...picked].filter(([choice]) => choice >= 0 && choice !== right).sort((a, b) => b[1] - a[1]);
  return { all: marks(first), none, finished, difference: difference(finished, none), wrong: wrong && { choice: wrong[0], times: wrong[1], beatsRight: wrong[1] > (picked.get(right) ?? 0) } };
}
