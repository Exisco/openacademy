/** What must be true before a draft can be submitted (PRD B5, the parts a browser can check). */
import type { PlannedLesson } from '../curriculum/catalogue.ts';
import { parts, type LessonParts } from './format.ts';

export interface DraftContent {
  minutes: number;
  materials: string;
  parts: LessonParts;
}

export interface Problem {
  field: string;
  message: string;
}

const partNames: Record<string, string> = Object.fromEntries(parts.map((p) => [p.key, p.heading]));

/** Links and contact details, which no lesson or exam may have. `name` says where the text is. */
export const findContacts = (name: string, text: string): string[] => [
  ...(/https?:\/\/|www\./i.test(text) ? [`"${name}" has a web link. Lessons must work without the internet.`] : []),
  ...(/[\w.+-]+@[\w-]+\.\w+/.test(text) ? [`"${name}" has an email address. Remove contact details.`] : []),
  ...(/(\+63|\b0)9\d{2}[ -]?\d{3}[ -]?\d{4}\b/.test(text) ? [`"${name}" has a mobile number. Remove contact details.`] : []),
];

export function findProblems(draft: DraftContent): Problem[] {
  const problems: Problem[] = [];
  if (!Number.isInteger(draft.minutes) || draft.minutes < 10 || draft.minutes > 30)
    problems.push({ field: 'minutes', message: 'Lesson time must be 10 to 30 minutes. Split a longer lesson into two.' });
  if (!draft.materials.trim())
    problems.push({ field: 'materials', message: 'Say what the child needs, for example "Paper and pencil".' });

  for (const { key } of parts) {
    const text = draft.parts[key];
    const name = partNames[key];
    if (!text.trim()) {
      problems.push({ field: key, message: `"${name}" is empty.` });
      continue;
    }
    for (const message of findContacts(name, text)) problems.push({ field: key, message });
  }
  return problems;
}

export const fewestExamples = 5;
export const exampleWord = (language: PlannedLesson['language']) => (language === 'fil' ? 'Halimbawa' : 'Example');
export const mathematicsSteps = ['1. Do it', '2. Draw it', '3. Write it'];

/** The headings that step by step needs inside a lesson. The teacher's editor doesn't ask for them yet. */
export function findHeadingProblems({ subject, language }: Pick<PlannedLesson, 'subject' | 'language'>, { workedExamples, explanation }: LessonParts): string[] {
  const headings = (text: string) => [...text.matchAll(/^### (.+)$/gm)].map((m) => m[1].trim());
  const examples = headings(workedExamples);
  const word = exampleWord(language);
  const numbered = examples.length >= fewestExamples && examples.every((heading, i) => heading === `${word} ${i + 1}`);
  const steps = subject !== 'mathematics' || headings(explanation).filter((h) => /^\d\. /.test(h)).join() === mathematicsSteps.join();
  return [
    ...(numbered ? [] : [`"Worked examples" needs at least ${fewestExamples} examples, each under its own heading, in order: "### ${word} 1", "### ${word} 2" and so on, with nothing else in the heading.`]),
    ...(steps ? [] : [`"Explanation" in a mathematics lesson needs these three headings, in this order: ${mathematicsSteps.map((s) => `"### ${s}"`).join(', ')}.`]),
  ];
}
