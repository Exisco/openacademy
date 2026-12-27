// Two moths by one lamp. The nearer one is the first guess, but it flies away. What a character does is the clue.
// The story's words and reasons aren't used, because the practice and the exam ask about them.
const lamp = () => {
  g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(0, -52, 62, 0, 7); g.fill();
  inked('M-40 -20H40L31 58H-31Z', '#fff'); inked('M-37 2H37L31 58H-31Z', '#ffd23e');
  inked('M0 -92C6 -74 24 -64 22 -46C20 -30 10 -22 0 -22C-10 -22 -20 -30 -22 -46C-24 -64 -6 -74 0 -92', '#ff8a1f');
};
/** Looks right. */
const moth = (color) => () => {
  inked('M-4 8C-34 8 -76 20 -70 48C-52 70 -10 42 0 14Z', color); inked('M14 2C10 -70 -60 -96 -78 -54C-86 -20 -30 4 14 2Z', color);
  inked('M-40 10a40 12 0 1 0 80 0a40 12 0 1 0 -80 0', '#8a5a2b'); inked('M31 4a15 15 0 1 0 30 0a15 15 0 1 0 -30 0', '#8a5a2b');
  sketch('M50 -10C54 -30 64 -38 76 -38M42 -11C42 -32 48 -44 58 -50', INK, 5); disc(51, 1, 4, '#fff');
};
/** Where the moth goes, once the card is told about. */
const way = (from, to, y, p, color) => {
  if (p <= 0) return;
  const x = from + (to - from) * p, back = Math.sign(from - to) * 22;
  sketch(`M${from} ${y}H${x}M${x + back} ${y - 18}L${x} ${y}L${x + back} ${y + 18}`, color, 12);
};

puzzle({
  question: 'Which is the young moth?',
  hint: 'It could think only of the light. A, or B?',
  a: (p) => {
    placed(255, 150, 1, lamp); placed(425, 100, .85, moth('#f7b2cc'));
    way(350, 560, 210, seg(p, .3, .7), RED);
  },
  b: (p) => {
    placed(255, 150, 1, lamp); placed(505, 100, .85, moth('#f7b2cc'), true);
    way(570, 340, 210, seg(p, .3, .7), GREEN);
  },
  why: ['A turns away from the light.', 'B flies straight to the light.'],
  thinking: 'Look closely!',
  answer: 'B', reply: "It's B!",
  tip: 'What a character does is a clue!', remember: 'Look for clues!',
});
