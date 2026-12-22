/**
 * One contributor is one YAML file in src/content/contributors. Everything in it is public, so
 * it holds only the name the person chose, which can be a pen name. The file name is their id and
 * their web address, so it must come from that public name too. Unknown fields are refused, to
 * keep emails, licence numbers and schools out.
 */
import { z } from 'astro/zod';

export const contributorId = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use a contributor id, such as mulat');

export const contributorSchema = z
  .object({
    name: z.string().trim().min(1).max(80).refine((name) => !name.includes('@'), 'Use a public name, not an email'),
    /** A group, such as our own team, instead of one person. */
    team: z.boolean().default(false),
    /** Mulat, the character that stands for the AI. It only drafts, and never counts as a teacher. */
    ai: z.boolean().default(false),
  })
  .strict();
