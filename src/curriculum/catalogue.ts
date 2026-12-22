/**
 * The fixed plan teachers contribute to: level > subject > lesson.
 * Teachers pick a lesson from this list; they cannot invent one.
 *
 * Competency wording comes from DepEd's MATATAG curriculum guides (Mathematics;
 * Reading and Literacy). The Mathematics guide publishes no codes, so `code` is
 * left out there rather than made up. Reading and Literacy in Grade 1 is taught
 * in the learner's first language; our lessons are in Filipino.
 */
import type { Language } from './levels';

export interface Subject {
  id: string;
  name: string;
}

export interface PlannedLesson {
  /** Permanent: used in web addresses, file names and draft ids. */
  id: string;
  level: string;
  subject: string;
  quarter: 1 | 2 | 3 | 4;
  language: Language;
  title: string;
  competency: { code?: string; text: string };
}

export const subjects: Subject[] = [
  { id: 'mathematics', name: 'Mathematics' },
  { id: 'reading-and-literacy', name: 'Reading and Literacy' },
];

const math = (
  id: string,
  quarter: PlannedLesson['quarter'],
  title: string,
  text: string,
): PlannedLesson => ({ id, level: 'grade-1', subject: 'mathematics', quarter, language: 'en', title, competency: { text } });

const reading = (
  id: string,
  title: string,
  code: string,
  text: string,
): PlannedLesson => ({ id, level: 'grade-1', subject: 'reading-and-literacy', quarter: 1, language: 'fil', title, competency: { code, text } });

export const plannedLessons: PlannedLesson[] = [
  math('shapes-around-us', 1, 'Shapes around us', 'Identify simple 2-dimensional shapes (triangle, rectangle, square) of different size and in different orientation.'),
  math('count-to-100', 1, 'Count to 100', 'Count up to 100.'),
  math('read-and-write-numbers', 1, 'Read and write numbers to 100', 'Read and write numerals up to 100.'),
  math('which-has-more', 1, 'Which has more?', 'Compare two numbers up to 20.'),
  math('make-ten', 1, 'Many ways to make 10', 'Compose and decompose numbers up to 10 using concrete materials.'),
  math('put-together', 1, 'Put together to add', 'Illustrate addition of numbers with sums up to 20 using a variety of concrete and pictorial models.'),
  math('take-away', 2, 'Take away to subtract', 'Illustrate subtraction involving numbers up to 20 using a variety of concrete and pictorial models.'),
  math('count-by-2s-5s-10s', 2, 'Count by 2s, 5s and 10s', 'Count by 2s, 5s and 10s up to 100.'),
  math('coins-and-bills', 3, 'Our coins and bills', 'Recognize coins (excluding centavo coins) and bills up to ₱100 and their notations.'),
  math('tell-the-time', 3, 'Tell the time', 'Read and write time by the hour, half hour, and quarter hour using an analog clock.'),
  reading('mga-pantig', 'Hatiin ang salita sa pantig', 'RL1PA-I-2', 'Segment a two-three syllable word into its syllabic parts.'),
  reading('mga-salitang-magkatugma', 'Mga salitang magkatugma', 'RL1PA-I-3', 'Identify rhyming words in nursery rhymes, poems, and chants.'),
  reading('unang-tunog', 'Ang unang tunog', 'RL1PA-I-5', 'Identify initial sounds (vowels, consonants, and semi-vowels, if any).'),
  reading('basahin-ang-salita', 'Basahin ang salita', 'RL1PWS-I-5', 'Sound out words accurately.'),
  reading('ang-payong-ni-lena', 'Ang payong ni Lena', 'RL1CAT-I-1', 'Comprehend stories.'),
];

export function getPlannedLesson(id: string): PlannedLesson {
  const lesson = plannedLessons.find((l) => l.id === id);
  if (!lesson) throw new Error(`"${id}" is not in the lesson plan (src/curriculum/catalogue.ts)`);
  return lesson;
}

export function getSubject(id: string): Subject {
  const subject = subjects.find((s) => s.id === id);
  if (!subject) throw new Error(`Unknown subject "${id}"`);
  return subject;
}

export const subjectsFor = (levelId: string) =>
  subjects.filter((s) => plannedLessons.some((l) => l.level === levelId && l.subject === s.id));
