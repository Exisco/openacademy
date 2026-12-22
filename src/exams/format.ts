/**
 * One practice exam is one YAML file in src/content/exams. Every question names the
 * planned lesson it practises, so the exam's grade, subject, language and competencies
 * all come from src/curriculum/catalogue.ts and are never typed twice.
 */
import { z } from 'astro/zod';
import { plannedLessons } from '../curriculum/catalogue';
import { credits } from '../lessons/credits';

const question = z
  .object({
    plan: z.string().refine((id) => plannedLessons.some((l) => l.id === id), 'Not in src/curriculum/catalogue.ts'),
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

export const examSchema = z
  .object({
    title: z.string().min(1),
    /** A guide for the family. There is no timer. */
    minutes: z.number().int().min(5).max(60),
    ...credits,
    adultNote: z.string().min(1),
    questions: z.array(question).min(3).max(30),
  })
  .strict()
  .refine((exam) => {
    const plans = exam.questions.map((q) => plannedLessons.find((l) => l.id === q.plan));
    return new Set(plans.map((p) => p && `${p.level} ${p.subject} ${p.language}`)).size === 1;
  }, 'All questions must be for one grade, subject and language');

export type ExamFacts = z.infer<typeof examSchema>;
