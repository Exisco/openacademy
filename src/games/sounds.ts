/** The sounds that games can use. Each is a file in src/games/sounds/, whose README says where it comes from. */
export const soundNames = ['metal', 'glass', 'plate', 'soft', 'bubbles', 'scrub', 'water', 'wipe'] as const;
/** Every game has this too. Its music is `music-<how the voice speaks>.mp3`, so that each age group has its own. */
export const always = ['done'] as const;
