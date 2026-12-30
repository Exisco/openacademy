/**
 * The score that parents and teachers can give Mulat: how likely they are to recommend it, from 0 to 10.
 * We keep a total for each score, month and kind of person, and never one person's answer. /what-we-count/ says so.
 */
export const raters = ['parent', 'teacher'] as const;
export type Rater = (typeof raters)[number];
export const scores = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export interface Rating { who: Rater; score: number }
/** A row of `feedback_scores`. */
export interface ScoreRow extends Rating { month: string; answers: number }

export const isRating = (sent: unknown): sent is Rating => {
  const { who, score } = (sent ?? {}) as Record<string, unknown>;
  return (raters as readonly unknown[]).includes(who) && (scores as readonly unknown[]).includes(score);
};

/** Such as 2026-12, in the Philippines, which is always 8 hours ahead of UTC. */
export const monthOf = (time: number) => new Date(time + 8 * 3_600_000).toISOString().slice(0, 7);

/** With fewer answers than this, one or two people move the score a lot. */
export const enoughAnswers = 30;

/** Net Promoter Score: the percent who gave 9 or 10, less the percent who gave 0 to 6. From -100 to 100, or null with no answers. */
export function recommendScore(rows: Pick<ScoreRow, 'score' | 'answers'>[]) {
  const count = (fits: (score: number) => boolean) => rows.reduce((sum, row) => sum + (fits(row.score) ? row.answers : 0), 0);
  const answers = count(() => true);
  const [likely, unlikely] = [count((score) => score >= 9), count((score) => score <= 6)];
  const exact = ((likely - unlikely) * 100) / answers;
  // Halves go away from zero, as in the SQL in docs/MAINTAINING.md. The last part turns -0 into 0.
  const nps = answers ? Math.sign(exact) * Math.round(Math.abs(exact)) || 0 : null;
  return { answers, likely, between: answers - likely - unlikely, unlikely, nps };
}
