/** Who made a lesson or an exam, how AI was used, and whether a teacher has checked it. */
import { z } from 'astro/zod';
import { contributorId } from '../contributors/format.ts';
import { aiUses } from './format.ts';

const reviewer = z.object({ id: contributorId, date: z.coerce.date() }).strict();
const reviewers = z
  .array(reviewer)
  .min(1)
  .refine((list) => new Set(list.map((r) => r.id)).size === list.length, 'List each reviewer once, with their latest date');

export const credits = {
  /** People are named by their file in src/content/contributors. */
  author: contributorId,
  aiUse: z.enum(aiUses),
  review: z.discriminatedUnion('status', [
    z.object({ status: z.literal('pending') }),
    z.object({ status: z.literal('approved'), reviewers }),
  ]),
};

export type Credits = z.infer<z.ZodObject<typeof credits>>;
