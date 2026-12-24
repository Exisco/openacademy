/**
 * What we count: how often lessons and exams are used, never who used them.
 * Each total is one number per lesson or exam. A visitor can add 1 and nothing else (src/api/count.ts).
 * A new total also needs a column: add a file to migrations/ and name the column in src/api/count.ts.
 */
export const totals = {
  /** Step by step opened, and its last step reached. */
  lesson: ['started', 'finished'],
  /** A finished exam adds to exactly one of these. `passed` leaves out perfect scores. */
  exam: ['notPassed', 'passed', 'perfect'],
} as const;

export type Kind = keyof typeof totals;
export type Total<K extends Kind> = (typeof totals)[K][number];
export type Counts<K extends Kind> = Record<Total<K>, number>;

/** Where the teacher area still looks for each kind in Firestore, until Phase 3 of docs/CLOUDFLARE-MIGRATION.md. */
export const collections: Record<Kind, string> = { lesson: 'lessonCounts', exam: 'examCounts' };

/** Percent of answers needed to pass. A change applies to new tries only, because old marks aren't kept. */
export const passMark = 75;

export const resultOf = (right: number, total: number): Total<'exam'> =>
  right === total ? 'perfect' : right * 100 >= total * passMark ? 'passed' : 'notPassed';

/** Reads a stored record, where a total that nobody has added to yet is missing. */
export const readCounts = <K extends Kind>(kind: K, stored: Record<string, unknown> = {}) =>
  Object.fromEntries(totals[kind].map((name) => [name, typeof stored[name] === 'number' ? stored[name] : 0])) as Counts<K>;

export function addUp<K extends Kind>(kind: K, all: Counts<K>[]): Counts<K> {
  const names: readonly Total<K>[] = totals[kind];
  return Object.fromEntries(names.map((name) => [name, all.reduce((sum, counts) => sum + counts[name], 0)])) as Counts<K>;
}
