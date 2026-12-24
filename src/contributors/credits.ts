/** Joins lessons and exams to the people who wrote and reviewed them. */
import { levels, type Language, type SiteLanguage } from '../curriculum/levels';
import type { Credits } from '../lessons/credits';

export interface Contributor { id: string; name: string; team: boolean; ai: boolean; href: string }

/** A published lesson or exam, as far as credits are concerned. */
export interface Work {
  kind: 'lesson' | 'exam';
  title: string;
  language: Language;
  level: string;
  subject: string;
  href: string;
  credits: Credits;
}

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
}

/** Everyone with published work, people before teams and the AI last, each with what they wrote and reviewed. */
export function profilesFrom(works: Work[], people: Contributor[]): Profile[] {
  const grade = (work: Work) => levels.findIndex((l) => l.id === work.level);
  const credited = works
    .map((work) => ({ ...work, ...nameCredits(work.credits, people) }))
    .sort((a, b) => grade(a) - grade(b) || a.subject.localeCompare(b.subject) || a.title.localeCompare(b.title));
  return people
    .map((person) => ({
      person,
      wrote: credited.filter((w) => w.author.id === person.id),
      reviewed: credited
        .flatMap((work) => work.reviewers.filter((r) => r.person.id === person.id).map(({ date }) => ({ work, date })))
        .sort((a, b) => b.date.getTime() - a.date.getTime()),
    }))
    .filter((p) => p.wrote.length || p.reviewed.length)
    .sort((a, b) => Number(a.person.ai) - Number(b.person.ai) || Number(a.person.team) - Number(b.person.team) || a.person.name.localeCompare(b.person.name));
}

const counted: Record<SiteLanguage, { lesson: (n: number) => string; exam: (n: number) => string; and: string }> = {
  en: { lesson: (n) => `${n} ${n === 1 ? 'lesson' : 'lessons'}`, exam: (n) => `${n} ${n === 1 ? 'exam' : 'exams'}`, and: 'and' },
  fil: { lesson: (n) => `${n} aralin`, exam: (n) => `${n} pagsusulit`, and: 'at' },
  ceb: { lesson: (n) => `${n} ka leksyon`, exam: (n) => `${n} ka pasulit`, and: 'ug' },
};

/** "2 lessons and 1 exam" */
export function countWorks(works: Pick<Work, 'kind'>[], language: SiteLanguage = 'en'): string {
  const words = counted[language];
  return (['lesson', 'exam'] as const)
    .map((kind) => ({ kind, n: works.filter((w) => w.kind === kind).length }))
    .filter(({ n }) => n)
    .map(({ kind, n }) => words[kind](n))
    .join(` ${words.and} `);
}

export const longDate = (date: Date, language: SiteLanguage = 'en') => date.toLocaleDateString(`${language}-PH`, { dateStyle: 'long', timeZone: 'UTC' });
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
