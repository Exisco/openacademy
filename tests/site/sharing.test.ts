/** Checks what search engines, AI tools and link previews are told about each page. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { siteAddress } from '../../src/config/address';

const pages = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'));
const read = (file: string) => readFileSync(join('dist', file), 'utf8');
const tag = (html: string, name: string) => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1];

it.each(pages)('%s has a picture, a title and a description for other apps to show', (page) => {
  const html = read(page);
  for (const name of ['og:title', 'og:description', 'og:image:alt']) expect(tag(html, name), name).toBeTruthy();
  expect(tag(html, 'og:url')).toBe(`${siteAddress}/${page.replace(/index\.html$/, '').replace(/^404\.html$/, '404/')}`);
  // The owner wants only the site's own name there, and beside the logo. The footer credits BetterGov.
  expect(html.slice(0, html.indexOf('</header>'))).not.toMatch(/bettergov/i);
  expect(html.slice(html.indexOf('<footer'))).toMatch(/<a href="https:\/\/bettergov\.ph">BetterGov<\/a>[^<]* Exisco\./);
  // The owner doesn't want Mulat called non-profit.
  expect(html.slice(html.indexOf('<footer'))).not.toMatch(/non-?profit|kumikita|negosyo/i);
  const picture = tag(html, 'og:image')!;
  expect(picture.startsWith(`${siteAddress}/share/`)).toBe(true);
  expect(existsSync(join('dist', picture.slice(siteAddress.length))), picture).toBe(true);
});

it('shows a game, and not the home page\'s picture, beside a link to the games', () => {
  const pictureOf = (page: string) => tag(read(page), 'og:image')!.split('/').at(-1);
  expect(pictureOf('games/index.html')).toBe('games-en.png');
  expect(pictureOf('fil/games/index.html')).toBe('games-fil.png');
  expect(pictureOf('games/washing-the-dishes/index.html')).toBe('game-washing-the-dishes.png');
});

it.each(pages.filter((page) => /(^|\/)(lessons|exams)\/[^/]+\/index/.test(page)))('%s has facts that match the page', (page) => {
  const html = read(page);
  const { '@graph': facts } = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1]);
  const work = facts.find((f: { '@type': string }) => f['@type'] === 'LearningResource');
  expect(work.url).toBe(tag(html, 'og:url'));
  expect(work.isAccessibleForFree).toBe(true);
  // An AI draft never passes for a lesson that a teacher wrote or checked.
  if (/ready for a teacher|Handa na|Andam na/.test(html)) expect(work.creativeWorkStatus).toMatch(/ready for/);
});

it('has share pictures of the size Facebook asks for, and light enough to send', async () => {
  const pictures = readdirSync('dist/share');
  expect(pictures.length).toBeGreaterThan(0);
  for (const picture of pictures) {
    const { width, height, format, size } = await sharp(readFileSync(join('dist/share', picture))).metadata();
    expect({ width, height, format }, picture).toEqual({ width: 1200, height: 630, format: 'png' });
    expect(size, picture).toBeLessThan(150 * 1024);
  }
});

describe('the sitemap', () => {
  const listed = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

  it('lists every page that search engines may show, and no other', () => {
    const open = pages.filter((page) => !read(page).includes('<meta name="robots" content="noindex">'));
    expect(listed.length).toBeGreaterThan(0);
    expect(listed).toEqual(open.map((page) => `${siteAddress}/${page.replace(/index\.html$/, '')}`).sort());
  });

  it('is named in robots.txt, which lets everyone read the pages', () => {
    const robots = read('robots.txt');
    expect(robots).toContain(`\nSitemap: ${siteAddress}/sitemap.xml\n`);
    expect(robots.match(/^Disallow: .*$/gm)).toEqual(['Disallow: /api/']);
  });
});
