import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { contributorSchema } from './contributors/format';
import { plannedLessons } from './curriculum/catalogue';
import { examSchema } from './exams/format';
import { gameSchema } from './games/format';
import { pictureBookSchema } from './kindergarten/format';
import { credits } from './lessons/credits';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lessons' }),
  schema: z
    .object({
      plan: z.string().refine((id) => plannedLessons.some((l) => l.id === id), 'Not in src/curriculum/catalogue.ts'),
      minutes: z.number().int().min(10).max(30),
      materials: z.string().min(1),
      /** The id at the end of a YouTube address, such as the part after "v=". Put it in quotes. */
      youtube: z.string().regex(/^[\w-]{11}$/, 'Give only the 11 characters that name the video, not its address').optional(),
      /** The same for the lesson's YouTube Short. The site doesn't show it: scripts/video.mjs reads it. */
      short: z.string().regex(/^[\w-]{11}$/, 'Give only the 11 characters that name the Short, not its address').optional(),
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

const kindergarten = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/kindergarten' }),
  schema: pictureBookSchema,
});

const games = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/games' }),
  schema: gameSchema,
});

export const collections = { lessons, exams, contributors, kindergarten, games };
