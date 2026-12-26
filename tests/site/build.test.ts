/** Checks the built public pages against the promises in docs/PRODUCT.md. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const pages = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html') && !f.startsWith('teachers'));
const size = (address: string) => statSync(join('dist', address)).size;

it.each(pages)('%s is light and loads nothing from other sites', (page) => {
  const html = readFileSync(join('dist', page), 'utf8');
  // The addresses of the page in each language are links, not something the browser loads. A phone gets the big icon only to put the site on its home screen.
  // A video loads only its picture until someone plays it.
  const loaded = [...html.matchAll(/<(?:script|link(?! rel="(?:alternate|canonical|apple-touch-icon)")|img|iframe|video)[^>]*?\s(?:(?<!<video[^>]*)src|href|poster)="([^"]+)"/g)].map((m) => m[1]);
  for (const [video] of html.matchAll(/<video[^>]*>/g)) expect(video).toContain('preload="none"');
  for (const address of loaded) expect(address).toMatch(/^\/(?!\/)/);

  const css = loaded.filter((a) => a.endsWith('.css'));
  // Counts every basic Latin font, though no page uses them all. The browser fetches the extended ones only if needed.
  const fonts = css.flatMap((a) => [...readFileSync(join('dist', a), 'utf8').matchAll(/\/assets\/[\w.-]+\.woff2/g)].map((m) => m[0])).filter((f) => !f.includes('latin-ext'));
  const total = size(page) + [...new Set([...loaded, ...fonts])].reduce((sum, a) => sum + size(a), 0);
  expect(total).toBeLessThan(300 * 1024);
});

it.each(pages)('%s has no script written into the page, which the security policy blocks', (page) => {
  // Facts for search engines are data, which the browser never runs.
  expect(readFileSync(join('dist', page), 'utf8').replaceAll('<script type="application/ld+json">', '')).not.toMatch(/<script(?![^>]*\ssrc=)|\son\w+="/);
});

it('has no sample people, who belong only in the preview', () => {
  expect(pages.length).toBeGreaterThan(0);
  expect(pages.filter((page) => page.startsWith('samples') || readFileSync(join('dist', page), 'utf8').includes('/samples/'))).toEqual([]);
});

it.each(pages.filter((p) => /^((fil|ceb)\/)?(lessons|exams)\/[^/]+\/index/.test(p)))('%s says so if AI drafted it, and if a teacher has yet to review it', (page) => {
  const html = readFileSync(join('dist', page), 'utf8');
  if (/Drafted by|Gumawa ng draft<|Naghimo sa draft</.test(html)) {
    const notice = html.match(/<div class="drafter[\s\S]*?<\/div>/)?.[0];
    expect(notice).toMatch(/our AI helper|aming AI helper|among AI helper/);
    expect(notice).toMatch(/ready for a teacher|Handa na|Andam na|has checked|Nasuri na|Nasusi na/);
  }
});

it.each(pages.filter((p) => /^((fil|ceb)\/)?lessons\/[^/]+\/index/.test(p)))('%s shows a mathematics video after the real things and before the drawing', (page) => {
  const html = readFileSync(join('dist', page), 'utf8');
  const [doIt, video, drawIt] = ['>1. Do it</h3>', 'data-video=', '>2. Draw it</h3>'].map((mark) => html.indexOf(mark));
  if (video < 0 || drawIt < 0) return;
  expect(doIt).toBeGreaterThan(0);
  expect(video).toBeGreaterThan(doIt);
  expect(drawIt).toBeGreaterThan(video);
});
