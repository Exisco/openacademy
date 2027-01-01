/** Joins lessons, exams and games to the people who wrote and reviewed them. */
import { levels, type Language, type Level, type SiteLanguage } from '../curriculum/levels';
import type { Credits } from '../lessons/credits';
import type { Helped } from './format';

export interface Contributor { id: string; name: string; team: boolean; ai: boolean; href: string; helped?: Helped[] }

/** A published lesson, exam or game, as far as credits are concerned. */
export interface Work {
  kind: 'lesson' | 'exam' | 'game';
  /** The lesson's id in the catalogue. A mixed exam has none. */
  lesson?: string;
  title: string;
  language: Language;
  /** A game has ages instead. */
  level?: string;
  ages?: [from: number, to: number];
  subject: string;
  href: string;
  credits: Credits;
}

/** A lesson that a teacher wrote needs the eyes of another one. */
export const byOneTeacher = ({ ai, team }: Contributor) => !ai && !team;

export interface Named { author: Contributor; reviewers: { person: Contributor; date: Date }[] }
export type CreditedWork = Work & Named;

/** Swaps ids for people. An unknown id, a writer reviewing their own work, or an AI posing as a teacher stops the build. */
export function nameCredits({ author, aiUse, review }: Credits, people: Contributor[]): Named {
  const find = (id: string) => {
    const person = people.find((p) => p.id === id);
    if (!person) throw new Error(`"${id}" has no file in src/content/contributors.`);
    return person;
  };
  const reviewers = review.status === 'approved' ? review.reviewers : [];
  if (reviewers.some((r) => r.id === author)) throw new Error(`${author} can't review their own work.`);
  const named = { author: find(author), reviewers: reviewers.map(({ id, date }) => ({ person: find(id), date })) };
  if (named.reviewers.some((r) => r.person.ai)) throw new Error("An AI can't review. Only a teacher can.");
  if (named.author.ai && aiUse !== 'drafted') throw new Error(`Work by ${author} must say "aiUse: drafted".`);
  return named;
}

export interface Profile {
  person: Contributor;
  wrote: CreditedWork[];
  reviewed: { work: CreditedWork; date: Date }[];
  helped: { work: CreditedWork; date: Date; did: Helped['did'] }[];
}

/** Everyone with published work, people before teams and the AI last, each with what they wrote, reviewed and helped improve. */
export function profilesFrom(works: Work[], people: Contributor[]): Profile[] {
  const grade = (work: Work) => (work.level ? levels.findIndex((l) => l.id === work.level) : levels.length);
  const credited = works
    .map((work) => ({ ...work, ...nameCredits(work.credits, people) }))
    .sort((a, b) => grade(a) - grade(b) || a.subject.localeCompare(b.subject) || a.title.localeCompare(b.title));
  const newestFirst = (a: { date: Date }, b: { date: Date }) => b.date.getTime() - a.date.getTime();
  const helpedBy = (person: Contributor) => (person.helped ?? []).map(({ lesson, part, did, date }) => {
    const work = credited.find((w) => w.kind === part && w.lesson === lesson);
    if (!work) throw new Error(`${person.id} helped with the ${part} "${lesson}", which isn't published.`);
    return { work, did, date };
  });
  return people
    .map((person) => ({
      person,
      wrote: credited.filter((w) => w.author.id === person.id),
      reviewed: credited
        .flatMap((work) => work.reviewers.filter((r) => r.person.id === person.id).map(({ date }) => ({ work, date })))
        .sort(newestFirst),
      helped: helpedBy(person).sort(newestFirst),
    }))
    .filter((p) => p.wrote.length || p.reviewed.length || p.helped.length)
    .sort((a, b) => Number(a.person.ai) - Number(b.person.ai) || Number(a.person.team) - Number(b.person.team) || a.person.name.localeCompare(b.person.name));
}

/** Splits what one person wrote by grade, youngest first. Each part is a page of its own for the AI, which drafts too much for one page. A game has no grade, so it is in none. */
export function byGrade(works: CreditedWork[]): { level: Level; works: CreditedWork[] }[] {
  return levels.map((level) => ({ level, works: works.filter((w) => w.level === level.id) })).filter((grade) => grade.works.length);
}

export interface Row { work: CreditedWork; exam?: CreditedWork }

/**
 * Puts works with the same reviewers together, so a page can say once who has reviewed them. Those that nobody has reviewed come first.
 * An exam shares a row with its lesson if both are in the same part.
 */
export function byReview(works: CreditedWork[]): { reviewers: Contributor[]; rows: Row[] }[] {
  const reviewers = (work: CreditedWork) => work.reviewers.map((r) => r.person).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  const key = (work: CreditedWork) => reviewers(work).map((p) => p.id).join();
  return [...new Set(works.map(key))].sort().map((same) => {
    const part = works.filter((w) => key(w) === same);
    const partner = (work: CreditedWork, kind: Work['kind']) => part.find((w) => w.kind === kind && w.lesson && w.lesson === work.lesson);
    return {
      reviewers: reviewers(part[0]),
      rows: part.filter((w) => w.kind === 'lesson' || !partner(w, 'lesson')).map((work) => ({ work, exam: work.kind === 'lesson' ? partner(work, 'exam') : undefined })),
    };
  });
}

const counted: Record<SiteLanguage, Record<Work['kind'], (n: number) => string> & { and: string }> = {
  en: { lesson: (n) => `${n} ${n === 1 ? 'lesson' : 'lessons'}`, exam: (n) => `${n} ${n === 1 ? 'exam' : 'exams'}`, game: (n) => `${n} ${n === 1 ? 'game' : 'games'}`, and: 'and' },
  fil: { lesson: (n) => `${n} aralin`, exam: (n) => `${n} pagsusulit`, game: (n) => `${n} laro`, and: 'at' },
  ceb: { lesson: (n) => `${n} ka leksyon`, exam: (n) => `${n} ka pasulit`, game: (n) => `${n} ka dula`, and: 'ug' },
};

/** "2 lessons and 1 exam". One that is listed twice counts once. */
export function countWorks(listed: Pick<Work, 'kind'>[], language: SiteLanguage = 'en'): string {
  const words = counted[language];
  const works = [...new Set(listed)];
  const parts = (['lesson', 'exam', 'game'] as const)
    .map((kind) => ({ kind, n: works.filter((w) => w.kind === kind).length }))
    .filter(({ n }) => n)
    .map(({ kind, n }) => words[kind](n));
  return [parts.slice(0, -1).join(', '), ...parts.slice(-1)].filter(Boolean).join(` ${words.and} `);
}

export const longDate = (date: Date, language: SiteLanguage = 'en') => date.toLocaleDateString(`${language}-PH`, { dateStyle: 'long', timeZone: 'UTC' });
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
