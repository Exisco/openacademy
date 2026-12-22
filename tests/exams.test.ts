import { describe, expect, it } from 'vitest';
import { examSchema } from '../src/exams/format';
import { bandFor, countRight, markAnswers } from '../src/exams/marking';

describe('marking', () => {
  it('tells right, wrong and unanswered apart, even when the first choice is right', () =>
    expect(markAnswers([0, 2, null], [0, 1, 0])).toEqual(['right', 'wrong', 'unanswered']));
  it('counts only right answers', () => expect(countRight(['right', 'wrong', 'unanswered', 'right'])).toBe(2));
  it.each([[8, 8, 'all'], [5, 8, 'most'], [4, 8, 'some'], [0, 8, 'some']] as const)('%i of %i gets the "%s" words', (right, total, band) =>
    expect(bandFor(right, total)).toBe(band));
});

describe('exam files', () => {
  const question = { plan: 'count-to-100', ask: 'What comes after 3?', choices: ['4', '5'], answer: '4', why: '3, 4.' };
  const exam = (...changes: object[]) => ({
    title: 'Counting', minutes: 10, author: 'openacademy-team', aiUse: 'drafted', review: { status: 'pending' }, adultNote: 'Read aloud.',
    questions: [question, question, ...(changes.length ? changes : [{}]).map((c) => ({ ...question, ...c }))],
  });
  const accepted = (value: object) => examSchema.safeParse(value).success;

  it('are accepted when complete', () => expect(accepted(exam())).toBe(true));
  it.each([
    ['an answer that is not a choice', { answer: '6' }],
    ['the same choice twice', { choices: ['4', '4'] }],
    ['a lesson outside the plan', { plan: 'made-up' }],
    ['a question from another grade', { plan: '24-hour-time' }],
    ['an unknown field', { hint: 'x' }],
  ])('are refused with %s', (_, change) => expect(accepted(exam(change))).toBe(false));
});
