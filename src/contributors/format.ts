/**
 * One contributor is one YAML file in src/content/contributors. Everything in it is public, so
 * it holds only the name the person chose, which can be a pen name, and what they helped improve. The file name is their id and
 * their web address, so it must come from that public name too. Unknown fields are refused, to
 * keep emails, licence numbers and schools out.
 */
import { z } from 'astro/zod';

export const contributorId = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use a contributor id, such as mulat');

/** What someone did for a lesson or exam that its own file can't show, because that names only its writer and who approved it as it is now. */
export const helps = ['asked-for-changes', 'reported-a-mistake', 'approved-earlier'] as const;

const helped = z
  .object({
    /** The lesson's id in src/curriculum/catalogue.ts, also for its exam. */
    lesson: z.string(),
    part: z.enum(['lesson', 'exam']),
    did: z.enum(helps),
    /** When they sent it. */
    date: z.coerce.date(),
    /** Where they sent it on GitHub. Never shown on the site, because it leads to their username. */
    issue: z.number().int().positive().optional(),
  })
  .strict();
export type Helped = z.infer<typeof helped>;

export const contributorSchema = z
  .object({
    name: z.string().trim().min(1).max(80).refine((name) => !name.includes('@'), 'Use a public name, not an email'),
    /** A group, such as our own team, instead of one person. */
    team: z.boolean().default(false),
    /** Mulat, the character that stands for the AI. It only drafts, and never counts as a teacher. */
    ai: z.boolean().default(false),
    /** Corrections that are on the site, and approvals of a text that has changed since. Approvals that still hold are in the lesson and exam files. */
    helped: z
      .array(helped)
      .refine((list) => new Set(list.map((h) => `${h.lesson} ${h.part} ${h.did} ${h.date.getTime()}`)).size === list.length, 'List each correction once')
      .default([]),
  })
  .strict()
  .refine((person) => !person.ai || !person.helped.length, 'Only people are thanked for reviews and reports');
