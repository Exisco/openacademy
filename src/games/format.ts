/** What a game's file in src/content/games holds. */
import { createHash } from 'node:crypto';
import { z } from 'astro/zod';
import { delivery, gameVoice, voiceModel, type AgeGroup } from './voice.ts';
import { credits } from '../lessons/credits.ts';
import { drawings, places } from './drawings-7-to-10.ts';
import { soundNames } from './sounds.ts';

const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-z][a-z-]*$/).refine((name) => !['say', 'done'].includes(name), 'Choose another id: the player uses this word');
const art = z.string().refine((name) => Object.hasOwn(drawings, name), { error: ({ input }) => `src/games/drawings-7-to-10.ts has no "${input}"` });
const ids = z.array(id).min(1).refine((names) => new Set(names).size === names.length, 'Name each thing once');
const place = z.enum(Object.keys(places) as [keyof typeof places]);
const sound = z.enum(soundNames);
const age = z.number().int().min(5).max(12);

const thing = z.object({
  id,
  /** Said by screen readers, and shown nowhere. */
  name: text,
  art,
  /** Its drawing once the step is done. */
  becomes: art.optional(),
  /** Where the middle of its foot stands, in a scene of 400 by 300. */
  at: z.tuple([z.number().min(0).max(400), z.number().min(0).max(300)]),
  /** What a child hears after picking it too early, or by mistake. */
  reply: text.optional(),
}).strict();

const play = z.discriminatedUnion('kind', [
  /** Tap the right things, in this order. */
  z.object({ kind: z.literal('pick'), order: ids, sound }).strict(),
  /** Bring things to a place. */
  z.object({ kind: z.literal('carry'), things: ids, to: id, sound }).strict(),
  /** Rub all over a thing, until what is under it shows. Small bubbles or drops fly off. */
  z.object({ kind: z.literal('rub'), thing: id, with: art, shape: z.enum(['round', 'box']), sound, rubbing: sound, throws: z.enum(['bubble', 'drop']) }).strict(),
]);

const step = z.object({ place, say: text, done: text, why: text, tip: text, things: z.array(thing).min(1), play }).strict().superRefine(({ things, play }, context) => {
  const problem = (message: string) => context.addIssue({ code: 'custom', message });
  const find = (name: string) => things.find((t) => t.id === name) ?? void problem(`This step has no thing called "${name}"`);
  if (new Set(things.map((t) => t.id)).size < things.length) problem('Two things have the same id');
  if (play.kind === 'pick') {
    play.order.forEach(find);
    // The first one is only ever tapped at the right time.
    for (const t of things) {
      if (play.order[0] !== t.id && !t.reply) problem(`"${t.id}" needs a reply, for a child who taps it too early`);
      if (play.order[0] === t.id && t.reply) problem(`"${t.id}" can't have a reply, because it comes first and is never tapped too early`);
    }
    for (const t of things) if (t.becomes) problem(`"${t.id}" can't become anything, because picking changes no drawing`);
  } else {
    for (const t of things) if (t.reply) problem(`"${t.id}" can't have a reply, because only a step with "pick" says it`);
    const target = play.kind === 'carry' ? play.to : play.thing;
    if (play.kind === 'carry') {
      play.things.forEach(find);
      if (play.things.includes(play.to)) problem(`"${play.to}" can't be brought to itself`);
      for (const t of things) if (t.becomes && play.things.includes(t.id)) problem(`"${t.id}" can't become anything, because it is hidden once it is brought to "${play.to}"`);
    }
    if (play.kind === 'rub') for (const t of things) if (t.becomes && t.id !== target) problem(`"${t.id}" can't become anything, because only "${target}" is rubbed`);
    const found = find(target);
    if (found && !found.becomes) problem(`Say what "${target}" becomes`);
  }
});

export const gameSchema = z.object({
  /** A playful name for the child. No other children's game has it. */
  title: text,
  /** What it really teaches, in the grown-up's words. It stands beside the title everywhere, and in search results. */
  skill: text,
  /** What is behind the game, in src/styles/games.css. It suits the game's age group and what the game is about. */
  background: z.enum(['suds']),
  minutes: z.number().int().min(2).max(15),
  ages: z.tuple([age, age]).refine(([from, to]) => from < to, 'Write the youngest age first, and then the oldest'),
  /** One sentence, for its card and for search engines. */
  about: text,
  learn: z.array(text).min(1),
  /** For the grown-up: why it matters, how to invite the child, and what to do beside them. */
  before: z.object({ why: text, invite: text, beside: text }).strict(),
  steps: z.array(step).min(3).max(12),
  /** The game isn't the end: `mission` hands over the real task, for today, and `tip` helps the grown-up to start it. */
  finish: z.object({ place, things: z.array(thing).min(1).refine((things) => things.every((t) => !t.reply && !t.becomes), 'Nothing here can have a reply or become anything, because the last picture has nothing to do'), say: text, mission: text, tip: text }).strict(),
  /** For the grown-up: one real thing to do together, words of praise, a question, and how to keep it safe. */
  after: z.object({ task: text, praise: z.array(text).min(1), talk: text, safety: z.array(text).min(1) }).strict(),
  ...credits,
}).strict();

export type GameFile = z.infer<typeof gameSchema>;
export type GameStep = GameFile['steps'][number];
export type GameThing = GameStep['things'][number];

/** Every line that a game says aloud. Each has a recording in public/voice/games/. */
export const spokenLines = ({ steps, finish }: Pick<GameFile, 'steps' | 'finish'>) =>
  [...new Set([...steps.flatMap((s) => [s.say, ...s.things.flatMap((t) => t.reply ?? []), s.done, s.why]), finish.say, finish.mission])];

/** Which way of speaking in src/games/voice.ts suits a game, by the youngest age it is for. */
export const deliveryOf = ({ ages: [youngest] }: Pick<GameFile, 'ages'>): AgeGroup => (youngest < 7 ? 'young' : youngest < 10 ? 'middle' : 'older');

/** The recording's name comes from its words, the voice and how it speaks. After a change to any of them, nobody hears an old recording. */
export const voiceFile = (line: string, said: AgeGroup) => `${createHash('sha256').update(JSON.stringify([gameVoice, voiceModel, delivery[said], line])).digest('hex').slice(0, 12)}.mp3`;
