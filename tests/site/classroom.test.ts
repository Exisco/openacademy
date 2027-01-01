/** Checks that the things drawn in the classroom look lead somewhere. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pathIn } from '../../src/config/language';
import { groups } from '../../src/kindergarten/plan';
import { subjectsFor } from '../../src/curriculum/catalogue';
import { gradeLevels, levels, siteLanguages } from '../../src/curriculum/levels';

const scene = (path: string) => {
  const html = readFileSync(`dist${path}index.html`, 'utf8');
  return { html, scene: html.match(/<section class="scene"[\s\S]*?<\/section>/)![0] };
};

it.each(siteLanguages)('has a door to every open grade, and no link on the others, in "%s"', (language) => {
  const { scene: corridor } = scene(pathIn(language, '/'));
  for (const { id, open } of levels) expect(corridor.includes(`href="${pathIn(language, `/${id}/`)}"`), id).toBe(open);
});

describe.each(gradeLevels.map((l) => l.id))('the room of %s', (level) => {
  it.each(siteLanguages)('has every subject and the exams, leading to a part of the page, in "%s"', (language) => {
    const { html, scene: room } = scene(pathIn(language, `/${level}/`));
    for (const id of [...subjectsFor(level).map((s) => s.id), 'exams']) {
      expect(room).toContain(`href="#${id}"`);
      expect(html).toContain(`<section id="${id}"`);
    }
  });
});

it.each(siteLanguages)('the room of kinder has every group of picture books, leading to a part of the page, in "%s"', (language) => {
  const { html, scene: room } = scene(pathIn(language, '/kinder/'));
  for (const { id } of groups) {
    expect(room).toContain(`href="#${id}"`);
    expect(html).toContain(`<section id="${id}"`);
  }
});

it.each(siteLanguages)('the kinder page writes each drawing out before it points to it, in "%s"', (language) => {
  const { html } = scene(pathIn(language, '/kinder/'));
  const pointers = [...html.matchAll(/<use href="#(drawn-[\w-]+)"/g)];
  expect(pointers.length).toBeGreaterThan(0);
  for (const { 1: id, index } of pointers) {
    const written = html.indexOf(`<g id="${id}">`);
    expect(written, id).toBeGreaterThan(-1);
    expect(written, id).toBeLessThan(index);
  }
});

it.each(siteLanguages)('has the button that stops the Christmas snow in every scene, hidden until it snows, in "%s"', (language) => {
  for (const path of ['/', ...levels.filter((l) => l.open).map(({ id }) => `/${id}/`)]) {
    expect(scene(pathIn(language, path)).scene, path).toMatch(/<button[^>]*snow-button[^>]* hidden/);
  }
});
