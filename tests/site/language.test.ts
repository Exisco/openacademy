/** Checks that the site is complete in every language and stays in the one the reader chose. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isTranslated, pathIn, translations } from '../../src/config/language';
import { siteLanguages } from '../../src/curriculum/levels';

const read = (page: string) => readFileSync(join('dist', page), 'utf8');
const all = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'));
const address = (page: string) => `/${page.replace(/index\.html$/, '')}`;
const english = all.filter((f) => !translations.some((language) => f.startsWith(`${language}/`)) && isTranslated(address(f)));

it.each(translations)('has a page in "%s" for every public page', (language) => {
  expect(english.length).toBeGreaterThan(0);
  const translated = all.filter((f) => f.startsWith(`${language}/`));
  expect(translated.map((f) => f.slice(`${language}/`.length)).sort()).toEqual([...english].sort());
});

describe.each(english)('%s', (page) => {
  const en = read(page);

  it('says which language it is in and links to the others', () => {
    for (const language of siteLanguages) {
      const html = language === 'en' ? en : read(`${language}/${page}`);
      expect(html).toContain(`<html lang="${language}">`);
      expect(html).toContain('<script src="/language.js">');
      // Search engines get one address for a page that also opens at our first one. Those they should skip need none.
      expect(html.includes(`<link rel="canonical" href="https://mulat.ph${pathIn(language, address(page))}">`)).toBe(!html.includes('<meta name="robots" content="noindex">'));
      for (const each of siteLanguages) {
        const href = pathIn(each, address(page));
        expect(html).toContain(`<a href="${href}" lang="${each}"`);
        expect(html).toContain(`<link rel="alternate" hreflang="${each}" href="https://mulat.ph${href}">`);
      }
      // Google knows Filipino only by the code for Tagalog.
      expect(html).toContain(`<link rel="alternate" hreflang="tl" href="https://mulat.ph${pathIn('fil', address(page))}">`);
      expect(html).toContain(`<link rel="alternate" hreflang="x-default" href="https://mulat.ph${address(page)}">`);
    }
  });

  it.each(translations)('links only to "%s" pages from its own, except where there is no translation', (language) => {
    const html = read(`${language}/${page}`).replace(/<ul class="language-switch".*?<\/ul>/s, '');
    const links = [...html.matchAll(/<a\s[^>]*?href="(\/[^"]*)"/g)].map((m) => m[1]);
    expect(links.filter((href) => !href.startsWith(`/${language}/`) && isTranslated(href))).toEqual([]);
    for (const href of links) expect(existsSync(join('dist', href.split('#')[0], 'index.html')), href).toBe(true);
  });

  // The title and description of a lesson or a game come from it, and it keeps its own language. A contributor's title is a name.
  it.skipIf(/^(lessons\/|games\/.+\/)/.test(page))('has its own title and description in every language', () => {
    const description = (html: string) => html.match(/<meta name="description" content="([^"]*)"/)![1];
    const title = (html: string) => html.match(/<title>([^<]*)</)![1];
    const translated = translations.map((language) => read(`${language}/${page}`));
    expect(new Set([en, ...translated].map(description)).size).toBe(siteLanguages.length);
    // Filipino and Cebuano share some titles, such as "Matematika". Some subjects have one name in every language.
    if (!/^(contributors\/.+\/|subjects\/(filipino|makabansa|epp|tle)\/)/.test(page)) for (const html of translated) expect(title(html)).not.toBe(title(en));
  });
});

it.each(translations)('names the same companies in "%s" as in the English of what we count', (language) => {
  const [en, other] = [read('what-we-count/index.html'), read(`${language}/what-we-count/index.html`)];
  for (const company of ['Google', 'Cloudflare']) expect(other.includes(company), company).toBe(en.includes(company));
});

it.each([['', 'the forms in the teacher area.'], ['fil', 'ang mga form sa bahagi para sa mga guro.'], ['ceb', 'ang mga form sa bahin para sa mga magtutudlo.']])('says in what we count ("%s") that the teacher forms keep something of an internet address, also while the emails are closed', (language, words) => {
  expect(read(join(language, 'what-we-count/index.html'))).toContain(words);
});
