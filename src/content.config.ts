import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { plannedLessons } from './curriculum/catalogue';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lessons' }),
  schema: z
    .object({
      plan: z.string().refine((id) => plannedLessons.some((l) => l.id === id), 'Not in src/curriculum/catalogue.ts'),
      minutes: z.number().int().min(10).max(30),
      materials: z.string().min(1),
      author: z.string().min(1),
      aiUse: z.enum(['none', 'assisted', 'drafted']),
      review: z.discriminatedUnion('status', [
        z.object({ status: z.literal('pending') }),
        z.object({ status: z.literal('approved'), reviewer: z.string().min(1), date: z.coerce.date() }),
      ]),
    })
    .strict(),
});

export const collections = { lessons };
