// A pond full of water looks ready, so A is often the first guess. The lesson's third step comes first. No list to put in order, in the practice or the exam, has this step.
const swimmer = () => { inked('M60 0L112 -44V44Z', '#ff8a1f', 9); inked('M-100 0C-60 -66 40 -66 78 0C40 66 -60 66 -100 0Z', '#ffd9a8', 9); disc(-62, -10, 11, INK); };
const pond = () => { inked('M200 64H550C540 150 490 196 375 196S210 150 200 64Z', '#bfe6ff'); sketch('M200 64q29 -14 58 0t58 0 58 0 58 0 58 0 60 0', '#0b4fd9', 6); sketch('M160 40H196C204 150 260 200 375 200S546 150 554 40H590', INK, 9); };
const job = (words, told, inside) => (p, color) => { pond(); inside(); text(p > .2 ? told : words, 375, 258, 48, p > .2 ? color : INK, 410); };

puzzle({
  question: 'What comes next?',
  hint: 'The pond is full of clean water. Put in the fish, or grow natural food?',
  a: job('put in the fish', 'little to eat yet', () => { placed(320, 120, .5, swimmer); placed(430, 140, .5, swimmer); }),
  b: job('grow natural food', 'food for the fish', () => [[260, 104], [300, 140], [345, 108], [380, 160], [415, 116], [455, 146], [490, 100], [335, 172]].forEach(([x, y]) => { disc(x, y, 11, INK); disc(x, y, 7, '#5fbf4a'); })),
  why: ['If the fish go in now, they find little natural food.', 'Tiny green plankton must grow first, to feed them.'],
  thinking: 'What will they eat?',
  answer: 'B', reply: "It's B.",
  tip: 'Grow natural food first, and then stock the fish.', remember: 'Plankton, then fish',
});
