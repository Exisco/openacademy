/** The voice of the games: Kokoro's, the same free one that reads the Kindergarten books. Lesson videos have a voice of their own. */

/** How old the children are, for the way that the voice speaks and for the music. */
export type AgeGroup = 'young' | 'middle' | 'older';

/** scripts/game-voice.mjs has every line said with this voice of this model. */
export const gameVoice = 'af_heart';
export const voiceModel = 'kokoro-v1.0.int8';

/** How fast it speaks to each age. 1 is the voice's own pace, and the Kindergarten books have 0.82. */
export const delivery: Record<AgeGroup, { speed: number }> = {
  young: { speed: 0.82 },
  middle: { speed: 0.92 },
  older: { speed: 1 },
};
