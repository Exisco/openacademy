import { describe, expect, it } from 'vitest';
import { byGrade, byReview, countWorks, nameCredits, profilesFrom, type Contributor, type Work } from '../src/contributors/credits';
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
  it('take what the person helped improve, once each', () => {
    const help = { lesson: 'count-to-100', part: 'exam', did: 'asked-for-changes', date: '2027-01-15', issue: 123 };
    expect(accepted({ name: 'Ana', helped: [help, { ...help, part: 'lesson' }] })).toBe(true);
    expect(accepted({ name: 'Ana', helped: [help, help] })).toBe(false);
    expect(accepted({ name: 'Ana', helped: [{ ...help, github: 'ana' }] })).toBe(false);
    expect(accepted({ name: 'Mulat', ai: true, helped: [help] })).toBe(false);
  });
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
  it('list what someone helped improve, newest first, even with nothing else to their name', () => {
    const day = (n: number) => new Date(Date.UTC(2027, 0, n));
    const count = { ...work('Count', 'grade-1', 'team'), lesson: 'count' };
    const exam = { ...work('Count', 'grade-1', 'team', undefined, 'exam'), lesson: 'count' };
    const helper = (helped: Contributor['helped']) => profilesFrom([count, exam], [person('team', true), { ...person('new'), helped }])[0];
    const { person: { id }, reviewed, helped } = helper([
      { lesson: 'count', part: 'lesson', did: 'reported-a-mistake', date: day(1) },
      { lesson: 'count', part: 'exam', did: 'asked-for-changes', date: day(3) },
      { lesson: 'count', part: 'lesson', did: 'approved-earlier', date: day(2) },
    ]);
    expect(id).toBe('new');
    expect(reviewed).toEqual([]);
    expect(helped.map((h) => [h.work.kind, h.did])).toEqual([['exam', 'asked-for-changes'], ['lesson', 'approved-earlier'], ['lesson', 'reported-a-mistake']]);
    expect(countWorks(helped.map((h) => h.work))).toBe('1 lesson and 1 exam');
    expect(() => helper([{ lesson: 'gone', part: 'exam', did: 'asked-for-changes', date: day(1) }])).toThrow("isn't published");
  });
  it('order written work by grade', () => expect(profiles[2].wrote.map((w) => w.title)).toEqual(['Earlier', 'Later']));
  it('list a game after the lessons', () => {
    const game: Work = { kind: 'game', title: 'Game', language: 'en', ages: [7, 10], subject: 'life-skills', href: '/', credits: { author: 'team', aiUse: 'none', review: { status: 'pending' } } };
    expect(profilesFrom([game, work('Lesson', 'grade-6', 'team')], people)[0].wrote.map((w) => w.title)).toEqual(['Lesson', 'Game']);
  });
  it('count lessons, exams and games', () => {
    expect(countWorks([{ kind: 'lesson' }, { kind: 'lesson' }, { kind: 'exam' }])).toBe('2 lessons and 1 exam');
    expect(countWorks([{ kind: 'lesson' }, { kind: 'exam' }], 'ceb')).toBe('1 ka leksyon ug 1 ka pasulit');
    expect(countWorks([{ kind: 'lesson' }, { kind: 'exam' }, { kind: 'game' }])).toBe('1 lesson, 1 exam and 1 game');
    expect(countWorks([])).toBe('');
  });
});

describe("the AI's drafts", () => {
  const drafted = (title: string, level: string, review?: Work['credits']['review'], kind?: Work['kind'], lesson = title): Work => {
    const draft = work(title, level, 'robot', review, kind);
    return { ...draft, lesson, credits: { ...draft.credits, aiUse: 'drafted' } };
  };
  const wrote = (...works: Work[]) => profilesFrom(works, people).find((p) => p.person.ai)!.wrote;

  it('are split by grade, youngest first, without empty grades', () =>
    expect(byGrade(wrote(drafted('B', 'grade-6'), drafted('A', 'kinder'))).map((g) => [g.level.id, g.works.length])).toEqual([['kinder', 1], ['grade-6', 1]]));
  it('share a row with their exam only if the same people reviewed both', () => {
    const parts = byReview(wrote(
      drafted('Both', 'grade-1'), drafted('Both', 'grade-1', undefined, 'exam'),
      drafted('Half', 'grade-1', approved('ben', 'ana')), drafted('Half', 'grade-1', undefined, 'exam'),
      drafted('Swapped', 'grade-1', approved('ana', 'ben')),
      { ...drafted('Mixed', 'grade-1', undefined, 'exam'), lesson: undefined },
    ));
    expect(parts.map(({ reviewers, rows }) => [reviewers.map((r) => r.id), rows.map(({ work, exam }) => [work.title, work.kind, !!exam])])).toEqual([
      [[], [['Both', 'lesson', true], ['Half', 'exam', false], ['Mixed', 'exam', false]]],
      [['ana', 'ben'], [['Half', 'lesson', false], ['Swapped', 'lesson', false]]],
    ]);
  });
  it('stay together if two reviewers share a name', () => {
    const namesakes = [person('robot', false, true), { ...person('ana'), name: 'Ana' }, { ...person('ana-2'), name: 'Ana' }];
    const works = [drafted('Both', 'grade-1', approved('ana', 'ana-2')), drafted('Both', 'grade-1', approved('ana-2', 'ana'), 'exam')];
    const parts = byReview(profilesFrom(works, namesakes).find((p) => p.person.ai)!.wrote);
    expect(parts.map(({ reviewers, rows }) => [reviewers.map((r) => r.id), rows.map(({ exam }) => !!exam)])).toEqual([[['ana', 'ana-2'], [true]]]);
  });
});
