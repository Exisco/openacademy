# Make a game

A game is a skill that a child practises on the screen beside a grown-up, and then does for real at home. The grown-up is the one who encourages, so there are no scores, stars to collect or reminders, and nothing about the child is kept. Every game lives under `/games/` and is in English for now, whichever language the site is in.

[Game ideas](GAME-IDEAS.md) lists what to make next.

## Rules for every game

1. **One age group, one look.** Pictures, background, words, voice and music all suit that age. There is no switch between looks. A skill that suits two age groups gets two games.
2. **A playful title.** It makes a child of that age want to play. The skill stands beside it in plain words for the grown-up.
3. **Rich 2D pictures.** They are warmer and more detailed than the drawings in our lessons. Everything is true to life in the Philippines.
4. **A fun background, never a plain colour.** Each game has its own, about what the game is about. Words stand on white over it, so that they stay easy to read. It moves slowly or not at all.
5. **A voice for every step.** Games have the free voice of the Kindergarten books. It speaks slower to the youngest, and at its own pace to the oldest. While [ElevenLabs is turned on](MAINTAINING.md#turn-on-the-elevenlabs-voice), the games that it has said completely have its voice instead, at the speeds in `src/games/voice.ts`. Lesson videos have a different voice.
6. **Natural sounds, and lively music that suits the age.** The music stays quiet, and quieter still while the voice speaks. Voice, sounds and music each have a switch.
7. **One screen, like an app on an iPad,** and on phones too, without scrolling. Anything else opens in a sheet over it. **All games** always leads back.
8. **Steps lead on by themselves.** There is no Back or Next: the next step comes when the child has done this one and the voice has finished.
9. **The end is a beginning.** The last screen invites the child to do it for real today, with their grown-up. The grown-up gets words of praise and what to keep safe.
10. **Kind words only.** A different answer gets help to look again, never a cross, a buzzer or the word "wrong".
11. **Free to share.** The repository is public, so every picture, sound and tune is our own or has a licence that allows it. The one exception is the ElevenLabs recordings, which [our licences don't cover](../README.md#share-and-reuse).

| Ages | Pictures and background | Free voice | Music |
| --- | --- | --- | --- |
| 5 to 7 | Big, round shapes in bright colours, and very few things | Slow, in very short sentences | Simple and bouncy, like a nursery tune |
| 7 to 10 | True proportions and real details, with playful things behind | A little slower than its own pace | Quick and cheerful |
| 10 to 12 | Closer to real life, with diagrams that explain. Nothing babyish | At its own pace | A steady beat, as in a song they would choose |

[How games look](DESIGN.md#games) has the details of the design.

## What a game's file holds

`src/content/games/washing-the-dishes.yaml` is a good one to copy, and `riding-a-jeepney.yaml` has the newer kinds of steps. `src/games/format.ts` has the rules. A game holds:

- `title` and `skill`: a playful name that makes a child of that age want to play, and the skill in plain words for the grown-up. Search first, because a name must not be one that another children's game has. The page's address says the skill.
- `ages`: the youngest and the oldest, from 5 to 12. The voice and the music follow from the youngest age.
- `background`: what is behind the game, drawn in `src/games/backgrounds/` and named in `src/styles/games.css`.
- `before`: for the grown-up, why it matters, how to invite the child, and what to do beside them.
- `steps`: what to do (`say`), what the child hears after it (`done`), why it matters (`why`), and one `tip` for the grown-up. `play` is one of four:
  - `pick`: tap the right things, in `order`. Every thing but the first in `order` needs a `reply` that helps the child look again. The first can't have one, because nobody would hear it. A thing in `order` can have a drawing that it `becomes`. With `moves`, one more thing goes to the `hand` of each one that is tapped, as a fare does.
  - `carry`: bring `things` to a place. It `becomes` another drawing when all of them are there.
  - `rub`: rub all over a thing with a tool, until what it `becomes` shows.
  - `watch`: `views` go by behind a window, and the child taps it at the last one. That one stays, so nobody can be too late. A tap before that gets the window's `reply`.
- `finish`: the last picture. The game isn't the end, so `mission` hands over the real task as an invitation for today, with a small challenge in it. `tip` helps the grown-up to start it right away.
- `after`: the same real task again on the page, words of praise, a question to talk about, and how to keep it safe.

Each action also works with single taps and with the keyboard, so don't ask for a drag in the words. `at` is where the middle of a thing's foot stands, in a scene of 400 by 300. [How games look](DESIGN.md#games) says which drawings suit which age.

`src/games/engine/` plays the steps. It knows nothing about dishes, ages or the rest of the site, and imports nothing from it, so it can become a project of its own later. Add to it only when a game needs it. Sounds come from `src/games/sounds/`, whose README says where each is from.

Every line has a recording. [Record the new lines](MAINTAINING.md#record-the-voice-of-a-game) after you change any words, or `npm test` fails.

## Before you send it

`npm test` checks the file, the recordings, the music and the background. `npm run test:browser` plays every game by tap and by keyboard, and checks that each step fits on iPads and phones. Then play it with a child, and listen to it all.
