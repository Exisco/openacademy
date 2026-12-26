// The competencies and what covers them, for scripts. src/curriculum/competencies.ts loads its files through Vite,
// which plain Node can't, so this reads the same files and takes the pairs from its text.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const folder = 'src/curriculum/competencies';
export const lists = readdirSync(folder).sort().flatMap((file) =>
  JSON.parse(readFileSync(`${folder}/${file}`, 'utf8')).map((list) => ({ ...list, level: file.replace('.json', '') })));

/** The competency that each planned lesson teaches, by the lesson's id. */
export const pairs = Object.fromEntries([...readFileSync('src/curriculum/competencies.ts', 'utf8').split('lessonCompetencies')[1]
  .matchAll(/^\s*'?([a-z0-9-]+)'?: '(g\d-[^']+)'/gm)].map((m) => [m[1], m[2]]));

export const written = (plan) => existsSync(`src/content/lessons/${plan.level}/${plan.subject}/${plan.id}.md`);
