/**
 * The lessons that teachers can write: everything in the plan, and every DepEd competency, that has no lesson yet.
 * Reading and Literature is left out, because its stories need new drawings in src/lessons/scenes.ts.
 */
import { getSubject, plannedLessons, type PlannedLesson } from '../curriculum/catalogue.ts';
import type { Part, SubjectCompetencies } from '../curriculum/competencies.ts';
import type { Language } from '../curriculum/levels.ts';

export interface Slot {
  /** A planned lesson's id, or the competency's id if no lesson is planned for it. The teacher's document carries it. */
  code: string;
  level: string;
  subject: string;
  /** What the lesson is taught in. */
  language: Language;
  /** Only a planned lesson has one. */
  title?: string;
  term?: 1 | 2 | 3;
  /** What the lesson must teach, with any smaller skills on lines of their own. */
  text: string;
  /** What `text` is written in. */
  textLanguage: Language;
}

const inLines = (parts: Part[] = [], indent = ''): string =>
  parts.map((part) => (typeof part === 'string' ? `\n${indent}- ${part}` : `\n${indent}- ${part.text}${inLines(part.parts, `${indent}  `)}`)).join('');

/** GMRC is part of our Life Skills. */
const subjectHere = (subject: string) => (subject === 'gmrc' ? 'life-skills' : subject);

const taughtIn = (subject: string): Language => plannedLessons.find((p) => p.subject === subject && !p.ownTopic)!.language;

/** `pairs` is `lessonCompetencies` in src/curriculum/competencies.ts, and `written` says whether a lesson has its file. */
export function openSlots({ lists, pairs, written }: { lists: SubjectCompetencies[]; pairs: Record<string, string>; written: (plan: PlannedLesson) => boolean }): Slot[] {
  const planned = plannedLessons.filter((p) => p.subject !== 'reading-and-literature' && !written(p))
    .map((p): Slot => ({
      code: p.id, level: p.level, subject: p.subject, language: p.language, title: p.title, term: p.term, text: p.competency.text,
      textLanguage: ['filipino', 'makabansa', 'epp'].includes(p.subject) ? 'fil' : 'en',
    }));
  const covered = new Set(Object.values(pairs));
  // Kindergarten lessons are picture books, which need drawings and recordings.
  const open = lists.filter((list) => list.level !== 'kinder').flatMap((list) => list.competencies.filter((c) => !covered.has(c.id)).map((c): Slot => {
    const subject = getSubject(subjectHere(list.subject)).id;
    return { code: c.id, level: list.level, subject, language: taughtIn(subject), term: c.term, text: c.text + inLines(c.parts), textLanguage: c.language ?? list.language };
  }));
  return [...planned, ...open];
}
