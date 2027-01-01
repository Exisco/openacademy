// One word differs, and it has the same letters in both. A reader in a hurry takes A. The lesson and its exam don't use "how" and "who" together.
const asks = (first) => (p, color) => {
  const on = seg(p, .3, .6), wide = 58 * on;
  text(`${first} old`, 375, 112, 100, INK, 400); text('are you?', 375, 222, 100, INK, 400);
  if (on <= 0) return;
  g.font = '100px Short';
  const whole = g.measureText(`${first} old`).width, size = Math.min(1, 400 / whole), long = g.measureText(first).width * size, x = 375 - whole * size / 2;
  sketch(`M${x} 134h${long * wide / 58}`, color, 12);
};

puzzle({
  question: 'Which makes sense?',
  hint: 'Read every letter. A, or B?',
  a: asks('Who'),
  b: asks('How'),
  why: ['A says, who old are you?', 'B says, how old are you?'],
  thinking: 'Read it again!',
  answer: 'B', reply: "It's B!",
  tip: 'Who and how have the same letters, so read them in order!', remember: 'Read every letter',
});
