/** How old the children are, for the way that the voice speaks and for the music. */
export type AgeGroup = 'young' | 'middle' | 'older';

interface Voice {
  /** For the credit on a game's page. */
  madeWith: string;
  id: string;
  model: string;
  /** How it speaks to each age. A lower stability gives an ElevenLabs voice more feeling, and a higher one makes it plainer. */
  delivery: Record<AgeGroup, { speed: number; stability?: number }>;
}

/** Every voice that the games can have. */
export const voices = {
  /** The free voice that reads the Kindergarten books, there at a speed of 0.82. */
  kokoro: { madeWith: 'Kokoro', id: 'af_heart', model: 'kokoro-v1.0.int8', delivery: { young: { speed: 0.82 }, middle: { speed: 0.92 }, older: { speed: 1 } } },
  /** Off unless ELEVENLABS_ENABLED turns it on. docs/MAINTAINING.md says how. */
  elevenlabs: { madeWith: 'ElevenLabs', id: 'sXcl1NoQHcU7NRh6Na5D', model: 'eleven_multilingual_v2', delivery: { young: { speed: 0.9, stability: 0.45 }, middle: { speed: 1.05 }, older: { speed: 1.05, stability: 0.7 } } },
} satisfies Record<string, Voice>;
export type VoiceName = keyof typeof voices;
