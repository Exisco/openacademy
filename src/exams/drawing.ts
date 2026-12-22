/** Chooses the questions for one try. Questions are known by their place in the exam's whole pool. */

/** Up to `count` places from the pool, those seen least often first and otherwise at random. */
export function draw(pool: number[], count: number, timesSeen: number[], random: () => number = Math.random): number[] {
  return pool
    .map((question) => ({ question, seen: timesSeen[question] ?? 0, luck: random() }))
    .sort((a, b) => a.seen - b.seen || a.luck - b.luck)
    .slice(0, count)
    .map((q) => q.question);
}

/** `each` questions from every concept, kept in concept order so a child meets one idea at a time. */
export const drawExam = (concepts: number[][], each: number, timesSeen: number[], random?: () => number): number[] =>
  concepts.flatMap((pool) => draw(pool, each, timesSeen, random));
