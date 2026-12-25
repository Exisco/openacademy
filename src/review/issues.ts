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
} as const;

export const formUrl = (form: keyof typeof forms, fields: Record<string, string> = {}) =>
  `${repository}/issues/new?${new URLSearchParams({ template: forms[form].file, ...fields })}`;

/** The form with this lesson filled in. The address in brackets names the lesson for good, even if its title changes. */
export const lessonFormUrl = (form: 'mistake' | 'review', { id, title, level }: Pick<PlannedLesson, 'id' | 'title' | 'level'>) => {
  const name = `${title}, ${getLevel(level).name}`;
  return formUrl(form, { title: `${forms[form].title}${name}`, lesson: `${name} (/lessons/${id}/)` });
};
