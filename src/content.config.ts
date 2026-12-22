import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { contributorSchema } from './contributors/format';
import { plannedLessons } from './curriculum/catalogue';
import { examSchema } from './exams/format';
import { credits } from './lessons/credits';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lessons' }),
  schema: z
    .object({
      plan: z.string().refine((id) => plannedLessons.some((l) => l.id === id), 'Not in src/curriculum/catalogue.ts'),
      minutes: z.number().int().min(10).max(30),
      materials: z.string().min(1),
      ...credits,
    })
    .strict(),
});

const exams = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/exams' }),
  schema: examSchema,
});

const contributors = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/contributors' }),
  schema: contributorSchema,
});

export const collections = { lessons, exams, contributors };
