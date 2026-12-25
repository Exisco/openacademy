/** Chooses the questions for one try. Questions are known by their place in the exam's whole pool. */

/** How many easy and how many hard questions every concept in a lesson exam needs, so trying again brings new ones. */
export const perLevel = 5;

/** Up to `count` places from the pool, those seen least often first and otherwise at random. */
function leastSeen(pool: number[], count: number, timesSeen: number[], random: () => number): number[] {
  return pool
    .map((question) => ({ question, seen: timesSeen[question] ?? 0, luck: random() }))
    .sort((a, b) => a.seen - b.seen || a.luck - b.luck)
    .slice(0, count)
    .map((q) => q.question);
}

/** Up to `count` places, half of them hard (rounded down) as far as the pool allows. The easy ones come first. */
export function draw(pool: number[], count: number, timesSeen: number[], hard: boolean[], random: () => number = Math.random): number[] {
  const hardOnes = pool.filter((q) => hard[q]);
  const easyOnes = pool.filter((q) => !hard[q]);
  const easy = leastSeen(easyOnes, count - Math.min(Math.floor(count / 2), hardOnes.length), timesSeen, random);
  return [...easy, ...leastSeen(hardOnes, count - easy.length, timesSeen, random)];
}

/** `each` questions from every concept, kept in concept order so a child meets one idea at a time. */
export const drawExam = (concepts: number[][], each: number, timesSeen: number[], hard: boolean[], random?: () => number): number[] =>
  concepts.flatMap((pool) => draw(pool, each, timesSeen, hard, random));
