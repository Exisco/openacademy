/**
 * Levels, and how lessons for each one look and sound.
 * Younger readers get larger Andika letters and first-person headings; the
 * styling itself lives in global.css under [data-reading].
 */
export type ReadingStyle = 'early' | 'middle' | 'upper';
/** What lessons and exams are written in. */
export type Language = 'en' | 'fil';
/** What the site's own menus and pages can be read in, in the order the reader sees them. */
export const siteLanguages = ['en', 'fil', 'ceb'] as const;
export type SiteLanguage = (typeof siteLanguages)[number];

export interface Level {
  id: string;
  name: string;
  ages: string;
  reading: ReadingStyle;
  /** Only open levels list lessons and take drafts. */
  open: boolean;
}

export const levels: Level[] = [
  { id: 'kinder', name: 'Kinder', ages: 'Age 5', reading: 'early', open: true },
  { id: 'grade-1', name: 'Grade 1', ages: 'Ages 6 to 7', reading: 'early', open: true },
  { id: 'grade-2', name: 'Grade 2', ages: 'Ages 7 to 8', reading: 'early', open: true },
  { id: 'grade-3', name: 'Grade 3', ages: 'Ages 8 to 9', reading: 'middle', open: true },
  { id: 'grade-4', name: 'Grade 4', ages: 'Ages 9 to 10', reading: 'middle', open: true },
  { id: 'grade-5', name: 'Grade 5', ages: 'Ages 10 to 11', reading: 'upper', open: true },
  { id: 'grade-6', name: 'Grade 6', ages: 'Ages 11 to 12', reading: 'upper', open: true },
];

/** The grades that have subjects and exams. Kindergarten has picture books instead: see src/kindergarten/. */
export const gradeLevels = levels.filter((l) => l.open && l.id !== 'kinder');

export function getLevel(id: string): Level {
  const level = levels.find((l) => l.id === id);
  if (!level) throw new Error(`Unknown level "${id}"`);
  return level;
}

export const languageNames: Record<SiteLanguage, string> = { en: 'English', fil: 'Filipino', ceb: 'Cebuano' };

export type PartKey =
  | 'objective'
  | 'priorKnowledge'
  | 'explanation'
  | 'workedExamples'
  | 'practice'
  | 'selfCheck'
  | 'answerKey'
  | 'adultNote';

type Headings = Record<PartKey, string>;

const plainEn: Headings = {
  objective: 'What you will learn',
  priorKnowledge: 'What you already know',
  explanation: 'Explanation',
  workedExamples: 'Worked examples',
  practice: 'Practice',
  selfCheck: 'Check yourself',
  answerKey: 'Answer key',
  adultNote: 'For the parent or facilitator',
};
const earlyEn: Headings = {
  objective: 'Today we will learn',
  priorKnowledge: 'You already know this',
  explanation: "Let's learn",
  workedExamples: "Let's do it together",
  practice: 'Your turn!',
  selfCheck: 'Can you do it?',
  answerKey: 'Answers',
  adultNote: 'For the parent or facilitator',
};
const plainFil: Headings = {
  objective: 'Ang matututuhan mo',
  priorKnowledge: 'Ang alam mo na',
  explanation: 'Paliwanag',
  workedExamples: 'Mga halimbawa',
  practice: 'Pagsasanay',
  selfCheck: 'Subukin ang sarili',
  answerKey: 'Mga sagot',
  adultNote: 'Para sa magulang o tagapagdaloy',
};
const earlyFil: Headings = {
  objective: 'Ang matututuhan natin',
  priorKnowledge: 'Alam mo na ito',
  explanation: 'Mag-aral tayo',
  workedExamples: 'Sabay nating gawin',
  practice: 'Ikaw naman!',
  selfCheck: 'Kaya mo na ba?',
  answerKey: 'Mga sagot',
  adultNote: 'Para sa magulang o tagapagdaloy',
};

export function headingsFor(reading: ReadingStyle, language: Language): Headings {
  if (language === 'fil') return reading === 'early' ? earlyFil : plainFil;
  return reading === 'early' ? earlyEn : plainEn;
}
