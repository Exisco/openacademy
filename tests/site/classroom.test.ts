/** Checks that the things drawn in the classroom look lead somewhere. */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { pathIn } from '../../src/config/language';
import { subjectsFor } from '../../src/curriculum/catalogue';
import { levels, siteLanguages } from '../../src/curriculum/levels';

const scene = (path: string) => {
  const html = readFileSync(`dist${path}index.html`, 'utf8');
  return { html, scene: html.match(/<section class="scene"[\s\S]*?<\/section>/)![0] };
};

it.each(siteLanguages)('has a door to every open grade, and no link on the others, in "%s"', (language) => {
  const { scene: corridor } = scene(pathIn(language, '/'));
  for (const { id, open } of levels) expect(corridor.includes(`href="${pathIn(language, `/${id}/`)}"`), id).toBe(open);
});

it.each(siteLanguages)('has every Grade 1 subject and the exams in the room, leading to a part of the page, in "%s"', (language) => {
  const { html, scene: room } = scene(pathIn(language, '/grade-1/'));
  for (const id of [...subjectsFor('grade-1').map((s) => s.id), 'exams']) {
    expect(room).toContain(`href="#${id}"`);
    expect(html).toContain(`<section id="${id}"`);
  }
});
