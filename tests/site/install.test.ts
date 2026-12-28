/** Checks that the site can be installed as an app, and that the offer keeps away from children at work. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { expect, it } from 'vitest';
import { siteLanguages } from '../../src/curriculum/levels';
import { pathIn } from '../../src/config/language';

const read = (page: string) => readFileSync(join('dist', page), 'utf8');
const first = (folder: string) => `/${folder}/${readdirSync(`dist/${folder}`, { withFileTypes: true }).find((f) => f.isDirectory())!.name}/`;

it('has what browsers ask for before they offer to install', async () => {
  expect(read('index.html')).toContain('<link rel="manifest" href="/manifest.webmanifest">');
  const manifest = JSON.parse(read('manifest.webmanifest'));
  expect(manifest).toMatchObject({ short_name: 'Mulat', start_url: '/', display: 'standalone' });
  expect(manifest.icons.map((icon: { sizes: string; purpose: string }) => `${icon.sizes} ${icon.purpose}`)).toEqual(['192x192 any', '512x512 any', '512x512 maskable']);
  for (const { src, sizes } of manifest.icons) {
    const { width, height, format } = await sharp(join('dist', src)).metadata();
    expect([`${width}x${height}`, format], src).toEqual([sizes, 'png']);
  }
});

it.each(siteLanguages)('has the banner in "%s", hidden until the browser can install, and never beside a lesson or an exam', (language) => {
  const page = (path: string) => read(join(pathIn(language, path), 'index.html'));
  const banner = /<section class="install[^>]* hidden/;
  for (const path of ['/', '/grade-1/', '/kinder/', '/exams/']) expect(page(path), path).toMatch(banner);
  for (const path of [first('lessons'), '/lessons/where-is-miso/', first('exams')]) expect(page(path), path).not.toMatch(banner);
  expect(existsSync(join('dist', pathIn(language, '/lessons/where-is-miso/')))).toBe(true);
});
