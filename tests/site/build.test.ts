/** Checks the built public pages against the promises in docs/PRODUCT.md. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { teacherVideos } from '../../src/config/site';

const pages = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html') && !f.startsWith('teachers'));
const size = (address: string) => statSync(join('dist', address)).size;

it.each(pages)('%s is light and loads nothing from other sites', (page) => {
  const html = readFileSync(join('dist', page), 'utf8');
  // The addresses of the page in each language are links, not something the browser loads. A phone gets the big icon only to put the site on its home screen.
  // A video loads only its picture until someone plays it.
  // A game's pictures wait until their step is near, like its recordings.
  const loaded = [...html.replace(/<img[^>]*\ssrc="\/game-pictures\/[^>]*\sloading="lazy"[^>]*>/g, '').matchAll(/<(?:script|link(?! rel="(?:alternate|canonical|apple-touch-icon)")|img|iframe|video)[^>]*?\s(?:(?<!<video[^>]*)src|href|poster)="([^"]+)"/g)].map((m) => m[1]);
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

it('keeps a bonus question out of the marked questions', () => {
  const read = (file: string) => readFileSync(join('dist/exams', file), 'utf8');
  const name = 'grade-5-english-fact-or-opinion';
  const html = read(`${name}/index.html`);
  expect(html.match(/<section[^>]*id="bonus"/)![0]).not.toContain('exam-question');
  expect(read(`${name}/key.json`)).not.toContain('AI helper');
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

it.each(pages.filter((p) => /^((fil|ceb)\/)?help-review\/index/.test(p)))('%s shows each video for teachers in its place, from YouTube or our own copy', (page) => {
  const html = readFileSync(join('dist', page), 'utf8');
  const mark = (video: keyof typeof teacherVideos) => (teacherVideos[video] ? `data-video="${teacherVideos[video]}"` : `src="/videos/${video}.mp4"`);
  for (const id of Object.values(teacherVideos)) expect(id).toMatch(/^([\w-]{11})?$/);
  expect(html.slice(0, html.indexOf('id="github"'))).toContain(mark('invitation'));
  expect(html.slice(html.indexOf('id="check"'), html.indexOf('id="next"'))).toContain(mark('how-to'));
  expect(html.match(/class="lesson-video/g)).toHaveLength(2);
});

it.each(pages.filter((p) => /^((fil|ceb)\/)?submit-lesson\/index/.test(p)))('%s shows the video about submitting a lesson above its steps', (page) => {
  const html = readFileSync(join('dist', page), 'utf8');
  const id = teacherVideos['submit-lesson'];
  expect(html.slice(0, html.indexOf('id="choose"'))).toContain(id ? `data-video="${id}"` : 'src="/videos/submit-lesson.mp4"');
});

it('serves the recordings of the voice that its games have and of the free voice, and no others', () => {
  const said = pages.filter((f) => f.startsWith('games/')).flatMap((f) => [...readFileSync(join('dist', f), 'utf8').matchAll(/data-voice="\/voice\/games\/([^"]+)"/g)].map(([, file]) => file));
  expect(said.length).toBeGreaterThan(0);
  // Finder on a Mac may leave a .DS_Store.
  const recordings = (folder: string) => readdirSync(folder).filter((name) => name !== '.DS_Store');
  expect(recordings('dist/voice/games').sort()).toEqual([...new Set([...said, ...recordings('src/content/game-voices/kokoro')])].sort());
});
