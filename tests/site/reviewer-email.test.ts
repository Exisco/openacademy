/** The address where teachers write in private is set in one place, and shows only once it is set. */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { reviewerEmail } from '../../src/config/site';

const read = (page: string) => readFileSync(`dist/${page}/index.html`, 'utf8');

it('is an email address, or not set yet', () => {
  if (reviewerEmail !== null) expect(reviewerEmail).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
});

it.each(['help-review', 'fil/help-review', 'ceb/help-review'])('%s shows it once it is set', (page) =>
  expect([...read(page).matchAll(/href="mailto:([^"]+)"/g)].map((m) => m[1])).toEqual(reviewerEmail ? [reviewerEmail] : []));

it('the privacy notice covers those emails once they can arrive', () =>
  expect(read('privacy').includes('When you email us to become a confirmed reviewer')).toBe(reviewerEmail !== null));
