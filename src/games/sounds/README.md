# Sounds of the games

`scripts/game-sounds.py` cuts these from recordings that their makers gave to everyone ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)), so they need no credit. We give it anyway. `scripts/game-music.py` makes the music.

| File | From |
| --- | --- |
| `metal`, `glass`, `plate`, `soft` | [Impact Sounds](https://kenney.nl/assets/impact-sounds) by Kenney: `impactMetal_light_000`, `impactGlass_light_000`, `impactPlate_light_000` and `impactSoft_medium_000` |
| `scrub`, `wipe` | [Brushing teeth](https://freesound.org/people/Ohrwurm/sounds/96904/) by Ohrwurm |
| `water` | [Water on Cup](https://freesound.org/people/lucaslara/sounds/154439/) by lucaslara |
| `bubbles` | [small water drops](https://freesound.org/people/arseniiv/sounds/257349/) by arseniiv |
| `coins` | `handleCoins2` in [RPG Audio](https://kenney.nl/assets/rpg-audio) by Kenney |
| `horn` | [horn](https://freesound.org/people/guitarguy1985/sounds/54086/) by guitarguy1985 |
| `engine` | [Diesel Truck Idling Front](https://freesound.org/people/ibirdfilm/sounds/128160/) by ibirdfilm |
| `done` | Three notes, made in the script. No recording is in it |
| `music-middle`, for ages 7 to 10 | Written for Mulat in `scripts/game-music.py`, and played by the instruments of [Fluid R3](https://packages.debian.org/sid/fluid-soundfont-gm) by Frank Wen, which are free under the MIT licence |

The clips by Ohrwurm, lucaslara, arseniiv, guitarguy1985 and ibirdfilm were taken from [ESC-50](https://github.com/karolpiczak/ESC-50), whose `LICENSE` file lists each of them as CC0.

Each age group has its own music. A game takes the file for its age by itself: `music-young` from 5, `music-middle` from 7 and `music-older` from 10. Make one before the first game for that age.

To add a sound, put it here, add its name and its maker to `src/games/sounds.ts` and its source to this table. The page of each game that uses it names the maker. Music gets its credit in the same file. Use only what is free to share in a public repository.
