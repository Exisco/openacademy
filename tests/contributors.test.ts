import { describe, expect, it } from 'vitest';
import { countWorks, nameCredits, profilesFrom, type Contributor, type Work } from '../src/contributors/credits';
import { contributorSchema } from '../src/contributors/format';
import { credits } from '../src/lessons/credits';

const person = (id: string, team = false, ai = false): Contributor => ({ id, name: id.toUpperCase(), team, ai, href: `/contributors/${id}/` });
const people = [person('team', true), person('ben'), person('ana'), person('new'), person('robot', false, true)];
const approved = (...ids: string[]) => ({ status: 'approved' as const, reviewers: ids.map((id, i) => ({ id, date: new Date(Date.UTC(2027, 0, i + 1)) })) });
const work = (title: string, level: string, author: string, review: Work['credits']['review'] = { status: 'pending' }, kind: Work['kind'] = 'lesson'): Work =>
  ({ kind, title, level, language: 'en', subject: 'mathematics', href: '/', credits: { author, aiUse: 'none', review } });

describe('contributor files', () => {
  const accepted = (value: object) => contributorSchema.safeParse(value).success;
  it('need only a public name', () => expect(accepted({ name: 'Pen Name' })).toBe(true));
  it.each([{ name: ' ' }, { name: 'ana@example.com' }, { name: 'Ana', email: 'ana@example.com' }, { name: 'Ana', licence: '123' }, { name: 'Ana', school: 'X' }])('refuse %o', (value) =>
    expect(accepted(value)).toBe(false));
});

describe('credits', () => {
  it('name the writer and every reviewer', () => {
    const named = nameCredits({ aiUse: 'none', author: 'team', review: approved('ana', 'ben') }, people);
    expect(named.author.name).toBe('TEAM');
    expect(named.reviewers.map((r) => r.person.name)).toEqual(['ANA', 'BEN']);
  });
  it('refuse someone without a file', () => expect(() => nameCredits({ aiUse: 'none', author: 'ghost', review: { status: 'pending' } }, people)).toThrow('src/content/contributors'));
  it('refuse a writer reviewing their own work', () => expect(() => nameCredits({ aiUse: 'none', author: 'ana', review: approved('ana') }, people)).toThrow("can't review"));
  it('let the AI draft but never review, or hide that it drafted', () => {
    expect(nameCredits({ aiUse: 'drafted', author: 'robot', review: approved('ana') }, people).author.ai).toBe(true);
    expect(() => nameCredits({ aiUse: 'drafted', author: 'ana', review: approved('robot') }, people)).toThrow("can't review");
    expect(() => nameCredits({ aiUse: 'assisted', author: 'robot', review: { status: 'pending' } }, people)).toThrow('aiUse: drafted');
  });
  it('refuse the same reviewer twice, and an approval by nobody', () => {
    expect(credits.review.safeParse(approved('ana', 'ana')).success).toBe(false);
    expect(credits.review.safeParse(approved()).success).toBe(false);
    expect(credits.review.safeParse(approved('ana')).success).toBe(true);
  });
});

describe('profiles', () => {
  const profiles = profilesFrom([
    work('Later', 'grade-6', 'team', approved('ana')),
    work('Earlier', 'grade-1', 'team', approved('ben', 'ana')),
    work('Mine', 'grade-2', 'ana', undefined, 'exam'),
  ], people);
  it('list people before teams, and leave out anyone with no published work', () =>
    expect(profiles.map((p) => p.person.id)).toEqual(['ana', 'ben', 'team']));
  it('keep what a person wrote apart from what they reviewed', () => {
    expect(profiles[0].wrote.map((w) => w.title)).toEqual(['Mine']);
    expect(profiles[0].reviewed.map((r) => r.work.title)).toEqual(['Earlier', 'Later']);
  });
  it('order written work by grade', () => expect(profiles[2].wrote.map((w) => w.title)).toEqual(['Earlier', 'Later']));
  it('count lessons and exams', () => {
    expect(countWorks([{ kind: 'lesson' }, { kind: 'lesson' }, { kind: 'exam' }])).toBe('2 lessons and 1 exam');
    expect(countWorks([{ kind: 'lesson' }, { kind: 'exam' }], 'ceb')).toBe('1 ka leksyon ug 1 ka pasulit');
    expect(countWorks([])).toBe('');
  });
});
