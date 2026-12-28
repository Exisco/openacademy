// "Cap" starts like "cat" and looks like it, so it is the first guess. But words that rhyme end the same, as Sam's hat and the cat do.
const cat = () => {
  sketch('M34 88C84 96 92 40 72 14', INK, 20); sketch('M34 88C84 96 92 40 72 14', '#e8a14d', 10);
  inked('M-40 96C-54 30 -30 -18 0 -18C30 -18 54 30 40 96Z', '#e8a14d'); inked('M-38 -40L-34 -84L-10 -62L10 -62L34 -84L38 -40C38 -6 -38 -6 -38 -40Z', '#e8a14d');
  disc(-14, -40, 5, INK); disc(14, -40, 5, INK); sketch('M-10 -22Q-5 -15 0 -22Q5 -15 10 -22', INK, 5);
  sketch('M-24 -32L-60 -38M-24 -22L-60 -18M24 -32L60 -38M24 -22L60 -18', INK, 3);
};
const hat = () => { inked('M-40 0C-40 -62 40 -62 40 0Z', '#7fb069'); inked('M-88 10C-48 -20 48 -20 88 10C48 28 -48 28 -88 10Z', '#7fb069'); };
const cap = () => { inked('M-52 14C-52 -56 52 -56 52 14Z', '#4aa8ea'); inked('M44 0C80 -2 106 10 108 24C80 26 40 22 -52 14Z', '#0b4fd9'); disc(0, -42, 7, INK); };
/** A word whose last two letters get a color once its card is told about. */
const word = (letters, x, p, color) => {
  g.font = '76px Short'; g.textAlign = 'left';
  const start = x - g.measureText(letters).width / 2;
  g.fillStyle = INK; g.fillText(letters[0], start, 246);
  g.fillStyle = p > .2 ? color : INK; g.fillText(letters.slice(1), start + g.measureText(letters[0]).width, 246);
};
const pair = (draw, letters, color) => (p) => { placed(255, 98, .88, cat); word('cat', 255, p, GREEN); placed(465, 116, 1, draw); word(letters, 465, p, color); };

puzzle({
  question: 'What rhymes with cat?',
  hint: "A cap, or Sam's hat? A, or B?",
  a: pair(cap, 'cap', RED),
  b: pair(hat, 'hat', GREEN),
  why: ['Cap starts like cat.', 'Hat ends like cat.'],
  thinking: 'Say them aloud!',
  answer: 'B', reply: "It's B!",
  tip: 'Words that rhyme end the same!', remember: 'cat, hat!',
});
