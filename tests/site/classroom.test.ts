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
