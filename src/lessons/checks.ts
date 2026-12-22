/** What must be true before a draft can be submitted (PRD B5, the parts a browser can check). */
import { parts, type LessonParts } from './format';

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
    if (/https?:\/\/|www\./i.test(text))
      problems.push({ field: key, message: `"${name}" has a web link. Lessons must work without the internet.` });
    if (/[\w.+-]+@[\w-]+\.\w+/.test(text))
      problems.push({ field: key, message: `"${name}" has an email address. Remove contact details.` });
    if (/(\+63|\b0)9\d{2}[ -]?\d{3}[ -]?\d{4}\b/.test(text))
      problems.push({ field: key, message: `"${name}" has a mobile number. Remove contact details.` });
  }
  return problems;
}
