/**
 * One practice exam is one YAML file in src/content/exams: a pool of questions grouped by
 * concept. There are two kinds.
 * - A lesson exam names its lesson once, in `plan`. Each try draws `each` questions from
 *   every concept, so a child who tries again meets new ones.
 * - A mixed exam covers several lessons. Every concept names its own lesson, and each try
 *   asks all the questions.
 * Grade, subject, language and competencies come from src/curriculum/catalogue.ts.
 */
import { z } from 'astro/zod';
import { plannedLessons } from '../curriculum/catalogue';
import { credits } from '../lessons/credits';

const plan = z.string().refine((id) => plannedLessons.some((l) => l.id === id), 'Not in src/curriculum/catalogue.ts');

const question = z
  .object({
    /** Lesson Markdown, pictures included. */
    ask: z.string().min(1),
    choices: z.array(z.string().min(1)).min(2).max(5),
    /** The right choice, word for word. */
    answer: z.string(),
    /** Shown with the marks, whether the child was right or wrong. */
    why: z.string().min(1),
  })
  .strict()
  .refine((q) => new Set(q.choices).size === q.choices.length, 'Two choices are the same')
  .refine((q) => q.choices.includes(q.answer), 'The answer must be one of the choices, word for word');

const concept = z
  .object({
    /** What the child practises, in the exam's language. A mixed exam uses the lesson's title. */
    name: z.string().min(1).optional(),
    plan: plan.optional(),
    questions: z.array(question).min(1).max(20),
  })
  .strict();

const facts = {
  /** A guide for the family. There is no timer. */
  minutes: z.number().int().min(3).max(60),
  ...credits,
  /** Replaces the usual advice for the grade in src/exams/words.ts. */
  adultNote: z.string().min(1).optional(),
};

const lessonExam = z
  .object({
    plan,
    ...facts,
    each: z.number().int().min(1).max(5),
    concepts: z.array(concept.refine((c) => c.name && !c.plan, 'A lesson exam gives each concept a name, and the lesson once at the top')).min(2).max(4),
  })
  .strict()
  // Three tries' worth, or trying again would bring the same questions back at once.
  .refine((exam) => exam.concepts.every((c) => c.questions.length >= exam.each * 3), 'Write at least three times `each` questions for every concept')
  .refine((exam) => {
    const asked = exam.concepts.flatMap((c) => c.questions).map((q) => `${q.ask} ${[...q.choices].sort()}`);
    return new Set(asked).size === asked.length;
  }, 'The same question is there twice');

const mixedExam = z
  .object({
    title: z.string().min(1),
    ...facts,
    concepts: z.array(concept.refine((c) => c.plan, 'Each concept in a mixed exam names its lesson')).min(2),
  })
  .strict()
  .refine((exam) => {
    const plans = exam.concepts.map((c) => plannedLessons.find((l) => l.id === c.plan));
    return new Set(plans.map((p) => p && `${p.level} ${p.subject} ${p.language}`)).size === 1;
  }, 'All concepts must be for one grade, subject and language');

export const examSchema = z.union([lessonExam, mixedExam]);

export type ExamFacts = z.infer<typeof examSchema>;

/**
 * What is wrong with an exam file, one line each, such as "concepts.0.questions.2.why: ...".
 * `examSchema` itself reports the rules of both kinds at once, which nobody can read.
 */
export function examProblems(data: unknown): string[] {
  const kind = data && typeof data === 'object' && 'plan' in data ? lessonExam : mixedExam;
  const result = kind.safeParse(data);
  return result.success ? [] : result.error.issues.map((i) => `${i.path.join('.') || 'exam'}: ${i.message}`);
}
