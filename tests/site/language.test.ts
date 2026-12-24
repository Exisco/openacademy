/** Checks that the Filipino site is complete and stays in Filipino. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { hasFilipino } from '../../src/config/language';

const read = (page: string) => readFileSync(join('dist', page), 'utf8');
const all = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'));
const filipino = all.filter((f) => f.startsWith('fil/'));
const address = (page: string) => `/${page.replace(/index\.html$/, '')}`;
const english = all.filter((f) => !f.startsWith('fil/') && hasFilipino(address(f)));

it('has a Filipino page for every public page', () => {
  expect(english.length).toBeGreaterThan(0);
  expect(filipino.map((f) => f.slice('fil/'.length)).sort()).toEqual([...english].sort());
});

describe.each(english)('%s', (page) => {
  const en = read(page);
  const fil = read(`fil/${page}`);

  it('says which language it is in and links to the other', () => {
    for (const [html, language] of [[en, 'en'], [fil, 'fil']]) {
      expect(html).toContain(`<html lang="${language}">`);
      expect(html).toContain('<script src="/language.js">');
      for (const [each, href] of [['en', address(page)], ['fil', address(`fil/${page}`)]]) {
        expect(html).toContain(`<a href="${href}" lang="${each}"`);
        if (each !== language) expect(html).toContain(`<link rel="alternate" hreflang="${each}" href="${href}">`);
      }
    }
  });

  it('links only to Filipino pages from the Filipino one, except where there is no Filipino', () => {
    const links = [...fil.replace(/<ul class="language-switch".*?<\/ul>/s, '').matchAll(/<a\s[^>]*?href="(\/[^"]*)"/g)].map((m) => m[1]);
    expect(links.filter((href) => !href.startsWith('/fil/') && hasFilipino(href))).toEqual([]);
    for (const href of links) expect(existsSync(join('dist', href.split('#')[0], 'index.html')), href).toBe(true);
  });

  // A lesson's title and description come from the lesson, which keeps its own language. A contributor's title is a name.
  it.skipIf(/^lessons\//.test(page))('has its own Filipino title and description', () => {
    const description = (html: string) => html.match(/<meta name="description" content="([^"]*)"/)![1];
    const title = (html: string) => html.match(/<title>([^<]*)</)![1];
    expect(description(fil)).not.toBe(description(en));
    if (!/^(contributors\/.+\/|subjects\/filipino\/)/.test(page)) expect(title(fil)).not.toBe(title(en));
  });
});

it('names the same companies in both versions of what we count', () => {
  const [en, fil] = [read('what-we-count/index.html'), read('fil/what-we-count/index.html')];
  for (const company of ['Google', 'Firebase', 'Cloudflare']) expect(fil.includes(company), company).toBe(en.includes(company));
});
