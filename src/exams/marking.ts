export type Answer = number | null;
export type Result = 'right' | 'wrong' | 'unanswered';
export type Band = 'all' | 'most' | 'some';

export const markAnswers = (answers: Answer[], key: number[]): Result[] =>
  key.map((right, i) => (answers[i] == null ? 'unanswered' : answers[i] === right ? 'right' : 'wrong'));

export const countRight = (results: Result[]) => results.filter((r) => r === 'right').length;

/** Chooses the kind words that go with the marks. It is not a pass mark. */
export const bandFor = (right: number, total: number): Band =>
  right === total ? 'all' : right >= total * 0.6 ? 'most' : 'some';
