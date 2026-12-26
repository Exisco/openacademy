/**
 * Which lessons to write next: `npm run next-lessons`, or `npm run next-lessons -- 2` for two
 * per subject. For each subject, planned lessons without a file come first, starting with the grade
 * that has the fewest written, so that every grade grows together. Then it takes the
 * grade with the fewest lessons, and that grade's first DepEd competency without one.
 * Subjects that src/curriculum/catalogue.ts doesn't have yet are listed at the end.
 * Kindergarten comes first, with the picture books that src/kindergarten/plan.ts has and nobody has written yet.
 */
import { plannedLessons, subjects } from '../src/curriculum/catalogue.ts';
import { existsSync } from 'node:fs';
import { groups, pictureBooks } from '../src/kindergarten/plan.ts';
import { lists as everyList, pairs, written } from './curriculum.mjs';

const lists = everyList.filter((l) => l.level !== 'kinder');

const each = Number(process.argv[2] ?? 1);
if (!Number.isInteger(each) || each < 1) throw new Error('Say how many lessons per subject, for example: npm run next-lessons -- 2');

const nameHere = (subject) => (subject === 'gmrc' ? 'life-skills' : subject);
const covered = new Set(Object.values(pairs));

const books = groups.map((group) => {
  const all = pictureBooks.filter((b) => b.group === group.id);
  const left = all.filter((b) => !existsSync(`src/content/kindergarten/${b.id}.yaml`));
  return { name: group.name.en, left, done: all.length - left.length };
});
console.log(`Kindergarten: ${books.reduce((n, g) => n + g.left.length, 0)} planned picture books without a file`);
for (let n = 0; n < each; n++) {
  const group = books.filter((g) => g.left.length).sort((a, b) => a.done - b.done)[0];
  if (!group) break;
  group.done++;
  const { id, title, aim, goals } = group.left.shift();
  console.log(`- ${group.name}: ${id}, "${title.en}" / "${title.fil}": ${aim} (${goals.join(', ')})`);
}

for (const { id, name } of subjects) {
  const planned = plannedLessons.filter((p) => p.subject === id && !written(p));
  const done = Object.fromEntries(lists.map((l) => [l.level, plannedLessons.filter((p) => p.subject === id && p.level === l.level && written(p)).length]));
  const count = Object.fromEntries(lists.map((l) => [l.level, plannedLessons.filter((p) => p.subject === id && p.level === l.level && !p.ownTopic).length]));
  const open = lists.filter((l) => nameHere(l.subject) === id).map((l) => ({ level: l.level, left: l.competencies.filter((c) => !covered.has(c.id)) }));
  const left = open.reduce((n, l) => n + l.left.length, 0);
  console.log(`\n${name}: ${left} competencies without a lesson, ${planned.length} planned lessons without a file`);
  for (let n = 0; n < each; n++) {
    const plan = planned.toSorted((a, b) => done[a.level] - done[b.level])[0];
    if (plan) {
      planned.splice(planned.indexOf(plan), 1);
      done[plan.level]++;
      console.log(`- ${plan.level}, planned: ${plan.id}, "${plan.title}": ${plan.competency.text}`);
      continue;
    }
    const next = open.filter((l) => l.left.length).sort((a, b) => count[a.level] - count[b.level])[0];
    if (!next) break;
    count[next.level]++;
    const c = next.left.shift();
    console.log(`- ${next.level}, new: ${JSON.stringify(c)}`);
  }
}

const absent = lists.filter((l) => !subjects.some((s) => s.id === nameHere(l.subject)));
if (absent.length) console.log(`\nNot subjects on the site yet: ${absent.map((l) => `${l.level} ${l.subject} (${l.competencies.length})`).join(', ')}`);
