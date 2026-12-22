/** Joins lessons and exams to the people who wrote and reviewed them. */
import { levels, type Language } from '../curriculum/levels';
import type { Credits } from '../lessons/credits';

export interface Contributor { id: string; name: string; team: boolean; href: string }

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

/** Swaps ids for people. An unknown id, or a writer reviewing their own work, stops the build. */
export function nameCredits({ author, review }: Pick<Credits, 'author' | 'review'>, people: Contributor[]): Named {
  const find = (id: string) => {
    const person = people.find((p) => p.id === id);
    if (!person) throw new Error(`"${id}" has no file in src/content/contributors.`);
    return person;
  };
  const reviewers = review.status === 'approved' ? review.reviewers : [];
  if (reviewers.some((r) => r.id === author)) throw new Error(`${author} can't review their own work.`);
  return { author: find(author), reviewers: reviewers.map(({ id, date }) => ({ person: find(id), date })) };
}

export interface Profile {
  person: Contributor;
  wrote: CreditedWork[];
  reviewed: { work: CreditedWork; date: Date }[];
}

/** Everyone with published work, people before teams, each with what they wrote and reviewed. */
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
    .sort((a, b) => Number(a.person.team) - Number(b.person.team) || a.person.name.localeCompare(b.person.name));
}

/** "2 lessons and 1 exam" */
export function countWorks(works: Pick<Work, 'kind'>[]): string {
  return (['lesson', 'exam'] as const)
    .map((kind) => ({ kind, n: works.filter((w) => w.kind === kind).length }))
    .filter(({ n }) => n)
    .map(({ kind, n }) => `${n} ${kind}${n === 1 ? '' : 's'}`)
    .join(' and ');
}

export const longDate = (date: Date) => date.toLocaleDateString('en-PH', { dateStyle: 'long', timeZone: 'UTC' });
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
