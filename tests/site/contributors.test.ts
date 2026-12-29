/** Checks that the pages of the AI's drafts leave nothing out and label all of it. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { siteLanguages } from '../../src/curriculum/levels';

const label = {
  en: /Drafted by AI\. (Ready for a teacher|Reviewed by)/,
  fil: /AI ang gumawa ng draft\. (Handa na para sa pagsusuri|Sumuri:)/,
  ceb: /AI ang naghimo sa draft\. (Andam na para sa pagsusi|Nagsusi:)/,
};
const exam = { en: /\bexams?\b/, fil: /\bpagsusulit\b/, ceb: /\bpasulit\b/ };

describe.each(siteLanguages)("Mulat's drafts in \"%s\"", (language) => {
  const home = join('dist', language === 'en' ? '' : language);
  const read = (...path: string[]) => readFileSync(join(home, ...path, 'index.html'), 'utf8');
  const grades = readdirSync(join(home, 'contributors/mulat'), { withFileTypes: true }).filter((f) => f.isDirectory()).map((f) => f.name);

  it('has a page for every grade, linked from its own', () => {
    const linked = [...read('contributors/mulat').matchAll(/href="[^"]*\/contributors\/mulat\/([\w-]+)\/"/g)].map((m) => m[1]);
    expect(grades.length).toBeGreaterThan(0);
    expect([...new Set(linked)].sort()).toEqual([...grades].sort());
  });

  it('lists every draft once, below words that say AI drafted it and whether a teacher has reviewed it', () => {
    const listed = grades.flatMap((grade) =>
      // One part for each list, which starts with what was said just before it.
      [...read('contributors/mulat', grade).matchAll(/<p class="mb-3[^>]*>(.*?)<\/p>\s*<ul[^>]*>(.*?)<\/ul>/gs)].flatMap(([, said, list]) => {
        expect(said, grade).toMatch(label[language]);
        return [...list.matchAll(/href="[^"]*\/((?:lessons|exams)\/[\w-]+)\/"/g)].map((m) => m[1]);
      }));
    const drafted = ['lessons', 'exams'].flatMap((kind) => readdirSync(join(home, kind))
      .map((name) => `${kind}/${name}`)
      .filter((path) => existsSync(join(home, path, 'index.html')) && /class="drafter/.test(read(path))));
    expect(listed.sort()).toEqual(drafted.sort());
  });

  it('lists every game that AI drafted on its own page, because a game has no grade', () => {
    const page = read('contributors/mulat');
    const drafted = readdirSync(join(home, 'games'), { withFileTypes: true }).filter((f) => f.isDirectory() && /class="drafter/.test(read('games', f.name))).map((f) => f.name);
    expect(drafted.length).toBeGreaterThan(0);
    expect([...page.matchAll(/href="[^"]*\/games\/([\w-]+)\/"/g)].map((m) => m[1]).sort()).toEqual(drafted.sort());
  });

  it('describes a grade as having exams only if it has one', () => {
    for (const grade of grades) {
      const page = read('contributors/mulat', grade);
      const described = page.match(/<meta name="description" content="([^"]*)"/)![1];
      const counted = page.match(/<p class="masthead-lede"[^>]*>([^<]*)</)![1];
      expect(exam[language].test(described), grade).toBe(exam[language].test(counted));
    }
  });

  it('names the lesson in every link to its exam', () => {
    const links = grades.flatMap((grade) => [...read('contributors/mulat', grade).matchAll(/<a ([^>]*)>(?:Practice exam|Pagsusulit|Pasulit)<\/a>/g)].map((m) => m[1]));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(link).toMatch(/aria-label="(Practice exam|Pagsusulit|Pasulit): [^"]+"/);
  });
});
