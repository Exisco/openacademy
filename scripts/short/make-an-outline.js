// The first sentence of the text is the first guess, but it tells only one fact. The main idea covers every picture.
const light = () => { for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); sketch('M0 -34V-46', INK, 7); g.restore(); } disc(0, 0, 27, INK); disc(0, 0, 21, '#ffd23e'); };
const shirt = () => inked('M-20 -38L-50 -18L-38 6L-26 -2V40H26V-2L38 6L50 -18L20 -38Q0 -22 -20 -38Z', '#7fb8ff', 6);
const plant = () => { sketch('M0 42V-8', '#1c8a4a', 9); inked('M0 -4C8 -40 44 -46 58 -34C50 -6 24 6 0 -4Z', '#2fa866', 6); inked('M0 14C-8 -20 -44 -26 -58 -14C-50 12 -24 24 0 14Z', '#2fa866', 6); sketch('M-34 44H34', '#8a5a2b', 9); };
const facts = (words, covered, p, color) => {
  [light, shirt, plant].forEach((draw, i) => {
    const x = 235 + i * 140;
    if (i < covered && p > .15 + i * .2) disc(x, 92, 64, color === RED ? '#ffd9df' : '#c9f0d6');
    placed(x, 92, 1, draw);
  });
  text(words, 375, 232, 48, INK, 410);
};

puzzle({
  question: 'Which is the main idea?',
  hint: 'The text has three facts. A, or B?',
  a: (p) => facts('The sun gives light.', 1, p, RED),
  b: (p) => facts('The sun helps us.', 3, p, GREEN),
  why: ['A tells only one fact.', 'B covers all three.'],
  thinking: 'Check each one',
  answer: 'B', reply: "It's B!",
  tip: 'The main idea covers all the details!', remember: 'It covers all!',
});
