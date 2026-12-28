/**
 * One practice exam is one YAML file in src/content/exams: a pool of questions grouped by
 * concept. There are two kinds.
 * - A lesson exam names its lesson once, in `plan`, and is a bank of easy and hard questions.
 *   Each try draws `each` questions from every concept, some of each level, so every try is about
 *   as hard as the last and a child who tries again meets new ones.
 * - A mixed exam covers several lessons. Every concept names its own lesson, and each try
 *   asks all the questions.
 * Grade, subject, language and competencies come from src/curriculum/catalogue.ts.
 * A lesson exam may also have one `bonus` question, about an idea in the lesson that goes beyond the
 * competency. It comes after the marks, and counts toward no marks and no totals.
 */
import { z } from 'astro/zod';
import { plannedLessons } from '../curriculum/catalogue.ts';
import { perLevel } from './drawing.ts';
import { credits } from '../lessons/credits.ts';

const plan = z.string().refine((id) => plannedLessons.some((l) => l.id === id), 'Not in src/curriculum/catalogue.ts');

const questionParts = z
  .object({
    /** Lesson Markdown, pictures included. */
    ask: z.string().min(1),
    /** Easy: one step, straight from the lesson. Hard: more steps, bigger numbers, or a new situation. Lesson exams need it. */
    level: z.enum(['easy', 'hard']).optional(),
    choices: z.array(z.string().min(1)).min(2).max(5),
    /** The right choice, word for word. */
    answer: z.string(),
    /** Shown with the marks, whether the child was right or wrong. */
    why: z.string().min(1),
  })
  .strict();
const checked = <T extends z.ZodType<{ choices: string[]; answer: string }>>(schema: T) =>
  schema
    .refine((q) => new Set(q.choices).size === q.choices.length, 'Two choices are the same')
    .refine((q) => q.choices.includes(q.answer), 'The answer must be one of the choices, word for word');
const question = checked(questionParts);
const bonus = checked(questionParts.omit({ level: true }));

const concept = z
  .object({
    /** What the child practises, in the exam's language. A mixed exam uses the lesson's title. */
    name: z.string().min(1).optional(),
    plan: plan.optional(),
    questions: z.array(question).min(1).max(40),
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
    /** At least one easy and one hard question. */
    each: z.number().int().min(2).max(5),
    concepts: z.array(concept.refine((c) => c.name && !c.plan, 'A lesson exam gives each concept a name, and the lesson once at the top')).min(2).max(4),
    bonus: bonus.optional(),
  })
  .strict()
  .superRefine((exam, context) =>
    exam.concepts.forEach((c, i) => {
      const report = (message: string) => context.addIssue({ code: 'custom', path: ['concepts', i, 'questions'], message });
      if (c.questions.some((q) => !q.level)) return report('Give every question a `level`: easy or hard');
      for (const level of ['easy', 'hard']) {
        const written = c.questions.filter((q) => q.level === level).length;
        if (written < perLevel) report(`Write at least ${perLevel} ${level} questions. There are ${written}`);
      }
    }),
  )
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

/** Sums in a text that don't add up, such as "7 + 5 = 13", each with the right total. */
export function wrongSums(text: string): { sum: string; total: number }[] {
  return [...text.replace(/(\d),(?=\d{3})/g, '$1').matchAll(/(?<![\d/] ?[+−×÷] ?|[\d/])(\d+(?: [+−×÷] \d+)+) = (\d+)(?![\d/])/g)].flatMap(([sum, left, right]) => {
    const [first, ...rest] = left.split(/ (?=[+−×÷])/);
    const total = rest.reduce((n, part) => {
      const by = Number(part.slice(2));
      return { '+': n + by, '−': n - by, '×': n * by, '÷': n / by }[part[0]]!;
    }, Number(first));
    return total === Number(right) ? [] : [{ sum, total }];
  });
}
