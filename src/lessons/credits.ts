/** Who made a lesson or an exam, how AI was used, and whether a teacher has checked it. */
import { z } from 'astro/zod';

const reviewer = z.object({ name: z.string().min(1), date: z.coerce.date() }).strict();

export const credits = {
  author: z.string().min(1),
  aiUse: z.enum(['none', 'assisted', 'drafted']),
  review: z.discriminatedUnion('status', [
    z.object({ status: z.literal('pending') }),
    z.object({ status: z.literal('approved'), reviewers: z.array(reviewer).min(1) }),
  ]),
};

export type Credits = z.infer<z.ZodObject<typeof credits>>;
