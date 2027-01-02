import type { AgeGroup } from './voice.ts';

/** The sounds that games can use, each with who recorded it. Each is a file in src/games/sounds/, whose README says where it comes from. */
export const makers = { metal: 'Kenney', glass: 'Kenney', plate: 'Kenney', soft: 'Kenney', bubbles: 'arseniiv', scrub: 'Ohrwurm', water: 'lucaslara', wipe: 'Ohrwurm', coins: 'Kenney', horn: 'guitarguy1985', engine: 'ibirdfilm' } as const;
export const soundNames = Object.keys(makers) as [keyof typeof makers];
/** Every game has this too, and nobody recorded it. Its music is `music-<how the voice speaks>.mp3`, so that each age group has its own. */
export const always = ['done'] as const;
/** Who made the music of each age group that has some. */
export const musicCredits: Partial<Record<AgeGroup, string>> = { middle: 'The music was written for Mulat, and Frank Wen’s Fluid R3 instruments play it.' };
