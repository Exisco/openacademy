/** What a Kindergarten lesson's file holds: a picture book of about 12 screens, in English and Filipino. */
import { createHash } from 'node:crypto';
import { z } from 'astro/zod';
import { credits } from '../lessons/credits.ts';
import { drawScene } from '../lessons/scenes.ts';

/** Words between stars are the ones the lesson is about, and are shown in yellow. */
const text = z.string().trim().min(1).refine((t) => (t.match(/\*/g)?.length ?? 0) % 2 === 0, 'Put a star on both sides of a word');
const both = z.object({ en: text, fil: text }).strict();
const lines = z.array(text).min(1).max(5);
const said = { en: lines, fil: lines };
const scene = z.string().superRefine((source, context) => {
  try {
    drawScene(source, 'en', (message) => new Error(message));
  } catch (error) {
    context.addIssue({ code: 'custom', message: `${source}: ${(error as Error).message}` });
  }
});

const screen = z.discriminatedUnion('kind', [
  /** The title. */
  z.object({ kind: z.literal('cover'), scene, tip: both }).strict(),
  /** One picture and what it shows. */
  z.object({ kind: z.literal('look'), scene, ...said, tip: both }).strict(),
  /** A game away from the screen. */
  z.object({ kind: z.literal('play'), scenes: z.array(scene).min(1).max(3), ...said, tip: both }).strict(),
  /** The child finds a picture. Each picture says what it shows, so a wrong tap teaches too. Without `ask`, the child hears what the right one shows. */
  z.object({ kind: z.literal('tap'), ask: both.optional(), right: z.number().int().min(0), pictures: z.array(z.object({ scene, en: text, fil: text }).strict()).min(2).max(3) }).strict()
    .refine((s) => s.right < s.pictures.length, 'There is no such picture: the first is 0'),
  /** The child answers aloud, and then hears an answer. */
  z.object({ kind: z.literal('say'), scene, ...said, then: both, tip: both }).strict(),
  z.object({ kind: z.literal('done'), scene, ...said }).strict(),
]).refine((s) => !('en' in s) || s.en.length === s.fil.length, 'Write as many Filipino lines as English ones');
export type Screen = z.infer<typeof screen>;

export const pictureBookSchema = z.object({
  minutes: z.number().int().min(5).max(15),
  /** What to have ready. */
  materials: both,
  /** One sentence about the lesson, for its card and for search. */
  about: both,
  screens: z.array(screen).min(8).max(16),
  /** What the grown-up can look for. There are no marks. */
  signs: z.object({ en: lines, fil: lines }).strict().refine((s) => s.en.length === s.fil.length, 'Write as many Filipino signs as English ones'),
  /** What to do next, whether it was easy or not. */
  after: both,
  ...credits,
}).strict();
export type PictureBookFile = z.infer<typeof pictureBookSchema>;

export const plain = (line: string) => line.replaceAll('*', '');

/** Said on every page of a kind, so they aren't in the files. */
export const always = {
  tap: { en: 'Tap the picture.', fil: 'Pindutin ang larawan.' },
  yes: { en: 'Yes!', fil: 'Oo!' },
  another: { en: 'Try another picture.', fil: 'Subukan ang ibang larawan.' },
};

/** What the child is asked to find. */
export const askOf = (s: Extract<Screen, { kind: 'tap' }>) => s.ask ?? { en: s.pictures[s.right].en, fil: s.pictures[s.right].fil };

/** Every English line that a lesson says aloud. Each has a recording in public/voice/. */
export function spokenLines(title: string, { screens }: Pick<PictureBookFile, 'screens'>): string[] {
  const all = screens.flatMap((s): string[] => {
    if (s.kind === 'cover') return [title];
    if (s.kind === 'tap') return [askOf(s).en, ...Object.values(always).map((a) => a.en), ...s.pictures.map((p) => p.en)];
    return [...s.en, ...(s.kind === 'say' ? [s.then.en] : [])];
  });
  return [...new Set(all.map(plain))];
}
/** The recording's name comes from its words, so changed words can't keep an old voice. */
export const voiceOf = (line: string) => createHash('sha256').update(plain(line)).digest('hex').slice(0, 12);
