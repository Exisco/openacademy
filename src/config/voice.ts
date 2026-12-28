/**
 * How Mulat's voice reads to each age. It is always the same ElevenLabs voice: only the delivery changes.
 * docs/MAINTAINING.md says how to write for each age, under "Write for the ear".
 */
export type AgeGroup = 'young' | 'middle' | 'older';

/** The group of a level from src/curriculum/levels.ts. It isn't the level's `reading`: Grade 2 reads in large letters, but listens at the normal pace. */
export function ageGroup(level: string): AgeGroup {
  if (level === 'kinder' || level === 'grade-1') return 'young';
  return level === 'grade-5' || level === 'grade-6' ? 'older' : 'middle';
}

/**
 * ElevenLabs' `voice_settings`. Speed goes from 0.7 to 1.2. A lower stability gives the voice more feeling, and a higher one makes it plainer.
 * 1.05 is this voice's normal pace: it pauses a lot between short lines. What isn't set here stays as ElevenLabs has it.
 * Stability is only 0, 0.5 or 1, because ElevenLabs' v3 model refuses anything between. Its other models take these too.
 */
export const delivery: Record<AgeGroup, { speed: number; stability?: 0 | 0.5 | 1 }> = {
  young: { speed: 0.9, stability: 0.5 },
  middle: { speed: 1.05 },
  older: { speed: 1.05, stability: 1 },
};
