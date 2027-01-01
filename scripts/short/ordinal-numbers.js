// We read from the left, so the second star from the left is the first guess. But this line starts at the flag.
const STAR = 'M0 -36L10 -12L35 -11L15 5L22 30L0 16L-22 30L-15 5L-35 -11L-10 -12Z';
const row = (picked, places, p, color) => {
  [205, 280, 355, 430, 505].forEach((x, i) => placed(x, 120, 1, () => inked(STAR, i === picked ? '#ffb31a' : '#e3e8f3', 6)));
  sketch('M565 160V50', INK, 8); inked('M565 50L525 66L565 84Z', '#2fa866', 6);
  if (p > .1) places.forEach(([i, word], n) => { if (p > .2 + n * .3) text(word, 205 + i * 75, 212, 35, color); });
};

puzzle({
  question: 'Which star is second?',
  hint: 'The line starts at the flag. A, or B?',
  a: (p) => row(1, [[0, '1st'], [1, '2nd']], p, RED),
  b: (p) => row(3, [[4, '1st'], [3, '2nd']], p, GREEN),
  why: ['A starts at the wrong end.', 'B starts at the flag. First, second!'],
  thinking: 'Find the flag!',
  answer: 'B', reply: "It's B!",
  tip: 'Always ask where the line starts!', remember: 'Find the start!',
});
