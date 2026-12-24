/** What the server and `npm run results` need to know about an exam. Built to /exams/<id>/key.json. */
import { createHash } from 'node:crypto';
import type { Exam } from './library';
import type { Lesson } from '../lessons/library';

export interface ExamKey {
  /** Changes when the words of the exam or of its lessons change, so old and new wording can be compared. */
  edition: string;
  /** Questions that a try asks from each concept. Missing if it asks them all. */
  each?: number;
  /** The lessons it practises. */
  lessons: string[];
  /** In the order of the page. `concept` and `lesson` are places in their lists. */
  questions: { id: string; concept: number; lesson: number; ask: string; choices: string[]; right: number }[];
}

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 12);

export function examKey({ concepts, plans, each }: Pick<Exam, 'concepts' | 'plans' | 'each'>, lessons: Pick<Lesson, 'plan' | 'parts'>[]): ExamKey {
  const words = plans.map((plan) => lessons.find((l) => l.plan.id === plan.id)?.parts ?? null);
  return {
    edition: hash([concepts.map((c) => [c.name, c.questions]), words]),
    each,
    lessons: plans.map((p) => p.id),
    questions: concepts.flatMap((c, concept) =>
      c.questions.map(({ ask, choices, answer }) => ({
        id: hash([ask, choices, answer]), concept, lesson: plans.indexOf(c.plan), ask, choices, right: choices.indexOf(answer),
      }))),
  };
}
