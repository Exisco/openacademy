/**
 * One lesson is one Markdown file: facts in the front matter, then the fixed
 * parts under fixed `##` headings. The headings in the file are always these
 * English ones; what a child sees is chosen by level and language.
 */
import type { PartKey } from '../curriculum/levels';

export const parts: { key: PartKey; heading: string }[] = [
  { key: 'objective', heading: 'Objective' },
  { key: 'priorKnowledge', heading: 'Prior knowledge' },
  { key: 'explanation', heading: 'Explanation' },
  { key: 'workedExamples', heading: 'Worked examples' },
  { key: 'practice', heading: 'Practice' },
  { key: 'selfCheck', heading: 'Self-check' },
  { key: 'answerKey', heading: 'Answer key' },
  { key: 'adultNote', heading: 'Note for the parent or facilitator' },
];

/** In characters. */
export const longestPart = 20_000;

export type LessonParts = Record<PartKey, string>;

export const emptyParts = (): LessonParts =>
  Object.fromEntries(parts.map((p) => [p.key, ''])) as LessonParts;

/** Reads the parts out of a lesson body and refuses missing, extra or misordered ones. */
export function parseParts(body: string): LessonParts {
  const chunks = body.split(/^## +/m);
  if (chunks[0].trim()) throw new Error('Text found before the first part');
  const found = chunks.slice(1).map((chunk) => {
    const newline = chunk.indexOf('\n');
    return newline < 0
      ? { heading: chunk.trim(), text: '' }
      : { heading: chunk.slice(0, newline).trim(), text: chunk.slice(newline).trim() };
  });
  const expected = parts.map((p) => p.heading).join(' > ');
  const actual = found.map((f) => f.heading).join(' > ');
  if (actual !== expected) throw new Error(`Lesson parts must be:\n${expected}\nbut were:\n${actual}`);
  const empty = found.find((f) => !f.text);
  if (empty) throw new Error(`The part "${empty.heading}" is empty`);
  return Object.fromEntries(parts.map((p, i) => [p.key, found[i].text])) as LessonParts;
}

export interface LessonFacts {
  plan: string;
  minutes: number;
  materials: string;
  /** A contributor id, never a teacher's account name. */
  author: string;
  aiUse: AiUse;
}

export const aiUses = ['none', 'assisted', 'drafted'] as const;
export type AiUse = (typeof aiUses)[number];

/** The lesson file for a submitted draft. It starts unreviewed. */
export function toMarkdown(facts: LessonFacts, text: LessonParts): string {
  const q = (s: string) => JSON.stringify(s);
  const front = [
    '---',
    `plan: ${facts.plan}`,
    `minutes: ${facts.minutes}`,
    `materials: ${q(facts.materials)}`,
    `author: ${facts.author}`,
    `aiUse: ${facts.aiUse}`,
    'review:',
    '  status: pending',
    '---',
  ].join('\n');
  // A teacher's own "## " line would read as a new part, so demote it.
  const body = parts
    .map((p) => `## ${p.heading}\n\n${text[p.key].trim().replace(/^#{1,2} +/gm, '### ')}`)
    .join('\n\n');
  return `${front}\n\n${body}\n`;
}
