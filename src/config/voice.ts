/**
 * Mulat's voices, for lesson videos and games alike. The language decides who speaks: one ElevenLabs voice for English and another for Filipino. The age decides how.
 * docs/MAINTAINING.md says how to write for each age, under "Write for the ear".
 */
export type AgeGroup = 'young' | 'middle' | 'older';

/** The group of a level from src/curriculum/levels.ts. It isn't the level's `reading`: Grade 2 reads in large letters, but listens at the normal pace. */
export function ageGroup(level: string): AgeGroup {
  if (level === 'kinder' || level === 'grade-1') return 'young';
  return level === 'grade-5' || level === 'grade-6' ? 'older' : 'middle';
}

/**
 * The voice for everything in English. This only names it: the key that pays for it stays secret.
 * The voice for Filipino is the one that ELEVENLABS_VOICE_ID names.
 */
export const englishVoice = 'sXcl1NoQHcU7NRh6Na5D';

/** The ElevenLabs model that Ian heard and chose both voices with. */
export const voiceModel = 'eleven_multilingual_v2';

/**
 * ElevenLabs' `voice_settings`. Speed goes from 0.7 to 1.2. A lower stability gives the voice more feeling, and a higher one makes it plainer.
 * 1.05 is the normal pace. At 0.9 the videos' voice, which pauses a lot between short lines, dragged: a Grade 1 video of 30 lines took 87 to 96 seconds. What isn't set here stays as ElevenLabs has it.
 * These suit `voiceModel`. ElevenLabs' v3 has no speed, and takes a stability of only 0, 0.5 or 1.
 */
export const delivery: Record<AgeGroup, { speed: number; stability?: number }> = {
  young: { speed: 0.95, stability: 0.45 },
  middle: { speed: 1.05 },
  older: { speed: 1.05, stability: 0.7 },
};
