/**
 * How Mulat's voice reads to each age. English and Filipino each have their own ElevenLabs voice, in lessons and games alike, and only the delivery changes with age.
 * docs/MAINTAINING.md says how to write for each age, under "Write for the ear".
 */
export type AgeGroup = 'young' | 'middle' | 'older';

/** The group of a level from src/curriculum/levels.ts. It isn't the level's `reading`: Grade 2 reads in large letters, but listens at the normal pace. */
export function ageGroup(level: string): AgeGroup {
  if (level === 'kinder' || level === 'grade-1') return 'young';
  return level === 'grade-5' || level === 'grade-6' ? 'older' : 'middle';
}

/** The male voice at ElevenLabs, for English. This only names it: the key that pays for it stays secret. */
export const englishVoice = 'sXcl1NoQHcU7NRh6Na5D';

/** Whose voice reads a language: the male one for English, and the female one for Filipino, which ELEVENLABS_VOICE_ID names. */
export const voiceFor = (language: string, env: Record<string, string | undefined>): string | undefined =>
  language === 'en' ? englishVoice : env.ELEVENLABS_VOICE_ID;

/** The ElevenLabs model that Ian heard and chose both voices with. */
export const voiceModel = 'eleven_multilingual_v2';

/**
 * ElevenLabs' `voice_settings`. Speed goes from 0.7 to 1.2. A lower stability gives the voice more feeling, and a higher one makes it plainer.
 * 1.05 is the normal pace, which Ian called perfect for ages 7 to 10 in English. The female voice pauses longer between short lines: at 0.9 it dragged. What isn't set here stays as ElevenLabs has it.
 * These suit `voiceModel`. ElevenLabs' v3 has no speed, and takes a stability of only 0, 0.5 or 1.
 */
export const delivery: Record<AgeGroup, { speed: number; stability?: number }> = {
  young: { speed: 0.9, stability: 0.45 },
  middle: { speed: 1.05 },
  older: { speed: 1.05, stability: 0.7 },
};
