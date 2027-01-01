/** Checks the lists that search loads, one for each language of the site. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { plannedLessons, topicOf } from '../../src/curriculum/catalogue';
import { siteLanguages } from '../../src/curriculum/levels';
import { topics } from '../../src/curriculum/topics';
import { searchIn, type Item } from '../../src/search/match';

describe.each(siteLanguages)('search in "%s"', (language) => {
  const home = join('dist', language === 'en' ? '' : language);
  const items = JSON.parse(readFileSync(join(home, 'search.json'), 'utf8')) as Item[];

  it('has every lesson, exam and game, at an address that opens', () => {
    const addresses = items.flatMap((i) => [i.path, ...(i.exam ? [i.exam] : [])]);
    const published = ['lessons', 'exams', 'games'].flatMap((kind) =>
      readdirSync(join(home, kind), { withFileTypes: true }).filter((f) => f.isDirectory()).map((f) => `${kind}/${f.name}/`));
    expect(addresses.sort()).toEqual(published.sort());
    for (const address of addresses) expect(existsSync(join(home, address, 'index.html')), address).toBe(true);
  });

  it('marks the lessons that the review inbox lists', () => {
    const toReview = items.filter((i) => i.toReview);
    expect(toReview.length).toBeGreaterThan(0);
    for (const { path, exam } of toReview) {
      const pages = [path, ...(exam ? [exam] : [])].map((address) => readFileSync(join(home, address, 'index.html'), 'utf8'));
      // Search engines list these too, so the page itself has to say that a review is still to come.
      expect(pages.some((html) => /"creativeWorkStatus":"[^"]*ready for/.test(html)), path).toBe(true);
    }
  });

  it('says the grade or ages, and the subject, of every result, and the term of all but our own topics', () => {
    for (const item of items) {
      if (item.isGame) expect(item.gradeName).toMatch(/^(Ages|Edad) \d/);
      else expect(item.gradeName).toBe(item.grade ? `Grade ${item.grade}` : 'Kinder');
      expect(item.subject).toBeTruthy();
    }
    expect(items.some((i) => i.termName)).toBe(true);
  });

  it('finds a game by "kinder" only if it is for that age', () => {
    for (const { title, words, grades } of items.filter((i) => i.isGame)) expect(words[1].includes('kinder'), title).toBe(grades!.includes(0));
  });

  it.each(['health', 'kalusugan', 'panglawas'])('finds the lessons on staying healthy first by "%s", then our values lessons on health, and no game', (query) => {
    const healthy = plannedLessons.filter(({ id }) => topics.find((t) => t.id === topicOf(id))?.group === 'Staying healthy').map(({ id }) => `lessons/${id}/`);
    const written = items.map((i) => i.path).filter((path) => healthy.includes(path));
    const found = searchIn(items)(query).items;
    expect(written.length).toBeGreaterThan(0);
    expect(found.slice(0, written.length).map((i) => i.path).sort()).toEqual(written.sort());
    const values = ['my-family-keeps-me-well', 'i-take-care-of-my-life', 'my-changing-self'].map((id) => `lessons/${id}/`);
    expect(found.map((i) => i.path)).toEqual(expect.arrayContaining(values));
    expect(found.filter((i) => i.isGame)).toEqual([]);
  });

  it.each(items.map((i) => [i.title, i.path]))('finds "%s" first by its title', (title, path) => {
    const found = searchIn(items)(title);
    expect(found.close).toBe(false);
    expect(found.items.slice(0, 2).map((i) => i.path)).toContain(path);
  });
});
