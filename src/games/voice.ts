/** The voice of the games, from ElevenLabs. Lesson videos have a voice of their own, and don't use this. */

/** How old the children are, for the way that the voice speaks and for the music. */
export type AgeGroup = 'young' | 'middle' | 'older';

/** Whose voice it is. This only names it: the key that pays for it stays secret. */
export const gameVoice = 'sXcl1NoQHcU7NRh6Na5D';

export const voiceModel = 'eleven_multilingual_v2';

/**
 * ElevenLabs' `voice_settings`. Speed goes from 0.7 to 1.2. A lower stability gives the voice more feeling, and a higher one makes it plainer.
 * 1.05 is the normal pace, which Ian called perfect for ages 7 to 10. What isn't set here stays as ElevenLabs has it.
 * These suit `voiceModel`. ElevenLabs' v3 has no speed, and takes a stability of only 0, 0.5 or 1.
 */
export const delivery: Record<AgeGroup, { speed: number; stability?: number }> = {
  young: { speed: 0.9, stability: 0.45 },
  middle: { speed: 1.05 },
  older: { speed: 1.05, stability: 0.7 },
};
