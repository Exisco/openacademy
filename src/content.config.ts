import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { contributorSchema } from './contributors/format';
import { plannedLessons } from './curriculum/catalogue';
import { examSchema } from './exams/format';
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

const lessonId = z.string().refine((id) => plannedLessons.some((l) => l.id === id), 'Not in src/curriculum/catalogue.ts');

const goFurther = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/go-further' }),
  schema: z
    .object({
      lesson: lessonId,
      title: z.string().min(1),
      minutes: z.number().int().min(5).max(20),
      /** A published lesson that takes the idea on, also from another grade or subject. */
      next: lessonId,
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

export const collections = { lessons, goFurther, exams, contributors, kindergarten };
