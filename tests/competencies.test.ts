import { expect, it } from 'vitest';
import { plannedLessons } from '../src/curriculum/catalogue';
import { competencyLists, lessonCompetencies, type Part } from '../src/curriculum/competencies';
import { getLevel } from '../src/curriculum/levels';
import { competencySubjectIn } from '../src/curriculum/names';

const all = competencyLists.flatMap(({ level, subject, competencies }) => competencies.map((c) => ({ ...c, level, subject })));

it('lists every competency we mapped, each once', () => {
  expect(all).toHaveLength(1496);
  expect(new Set(all.map((c) => c.id)).size).toBe(all.length);
});

it.each(competencyLists.map((list) => [`${list.level} ${list.subject}`, list] as const))('%s is complete and in term order', (_, list) => {
  expect(getLevel(list.level).open).toBe(true);
  expect(competencySubjectIn('en', list.subject)).toBeTruthy();
  expect(list.sources.length).toBeGreaterThan(0);
  const terms = list.competencies.map((c) => c.term);
  expect(terms).toEqual([...terms].sort());
  expect(new Set(terms)).toEqual(new Set([1, 2, 3]));
  const filled = (parts: Part[]): boolean => parts.every((p) => (typeof p === 'string' ? p.trim() : p.text.trim() && filled(p.parts)));
  for (const c of list.competencies) {
    expect(c.domain.trim() && c.text.trim() && filled(c.parts ?? []), c.id).toBeTruthy();
    if (c.weeks) expect(c.weeks[0], c.id).toBeLessThanOrEqual(c.weeks[1]);
  }
});

it('every lesson based on DepEd teaches a listed competency of its own grade, subject and term', () => {
  expect(Object.keys(lessonCompetencies).sort()).toEqual(plannedLessons.filter((p) => !p.ownTopic).map((p) => p.id).sort());
  for (const plan of plannedLessons.filter((p) => !p.ownTopic)) {
    const subject = plan.subject === 'life-skills' ? 'gmrc' : plan.subject;
    expect(all.find((c) => c.id === lessonCompetencies[plan.id]), plan.id).toMatchObject({ level: plan.level, subject, term: plan.term });
  }
});
