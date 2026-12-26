/**
 * Links to the forms in .github/ISSUE_TEMPLATE, where people report mistakes and send reviews.
 * GitHub fills in a text field whose id is in the address, and ignores one it doesn't know, so
 * tests/issues.test.ts checks that every id here is in the form.
 */
import { repository } from '../config/site';
import type { PlannedLesson } from '../curriculum/catalogue';
import { getLevel } from '../curriculum/levels';

export const forms = {
  mistake: { file: '1-mistake.yml', title: 'Mistake: ' },
  review: { file: '2-review.yml', title: 'Review: ' },
  reviewer: { file: '3-reviewer.yml', title: 'New reviewer' },
  lesson: { file: '4-lesson.yml', title: 'New lesson: ' },
} as const;

export const formUrl = (form: keyof typeof forms, fields: Record<string, string> = {}) =>
  `${repository}/issues/new?${new URLSearchParams({ template: forms[form].file, ...fields })}`;

type Place = Pick<PlannedLesson, 'id' | 'title' | 'level'>;

/** The form with this lesson filled in. The address in brackets names the lesson for good, even if its title changes. */
export const lessonFormUrl = (form: 'mistake' | 'review', { id, title, level }: Place, fields: Record<string, string> = {}) => {
  const name = `${title}, ${getLevel(level).name}`;
  return formUrl(form, { title: `${forms[form].title}${name}`, lesson: `${name} (/lessons/${id}/)`, ...fields });
};

/** What the review form says for each result. It stays in English, so that one search on GitHub finds every review. */
export const results = {
  approve: 'Approve: all six areas pass',
  back: 'Send back: something needs changes',
  stop: 'Stop: something is untrue or unsafe',
  skip: 'I checked only the lesson',
} as const;
export type Result = keyof typeof results;

export interface Review {
  lesson: Exclude<Result, 'skip'>;
  exam: Result;
  changes: string;
  /** The name to show if the teacher approves. */
  name: string;
}

/** The most the inbox takes for changes. GitHub refuses an address over about 8,000 characters, and signing in there first makes it longer. */
export const longestChanges = 3000;

export const reviewFormUrl = (place: Place, { lesson, exam, changes, name }: Review) =>
  lessonFormUrl('review', place, {
    'lesson-result': results[lesson],
    'exam-result': results[exam],
    ...(changes.trim() && { changes: changes.trim() }),
    ...(name.trim() && { 'public-name': name.trim() }),
  });
