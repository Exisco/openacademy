/** Who made a lesson or an exam, how AI was used, and whether a teacher has checked it. */
import { z } from 'astro/zod';

export const credits = {
  author: z.string().min(1),
  aiUse: z.enum(['none', 'assisted', 'drafted']),
  review: z.discriminatedUnion('status', [
    z.object({ status: z.literal('pending') }),
    z.object({ status: z.literal('approved'), reviewer: z.string().min(1), date: z.coerce.date() }),
  ]),
};
