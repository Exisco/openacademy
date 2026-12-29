// A only adds the suffix, so it is often the first guess. "Clarify" is not in the lesson, its practice or its exam.
const verb = (first, end) => (p, color) => {
  g.font = '88px Short';
  const a = g.measureText(first).width, b = g.measureText(end).width, size = Math.min(1, 400 / (a + b)), x = 375 - (a + b) * size / 2;
  g.font = `${88 * size}px Short`; g.textAlign = 'left'; g.fillStyle = INK; g.fillText(first, x, 130); g.fillText(end, x + a * size, 130);
  if (p > 0) { sketch(`M${x} 154h${a * size * seg(p, .1, .5)}`, color, 10); if (p > .5) text(first === 'clar' ? 'clear changes to clar' : 'not a word', 375, 226, 40, color, 400); }
};

puzzle({
  question: 'Which means "make clear"?',
  hint: 'One of these is not a word. A, or B?',
  a: verb('clear', 'ify'),
  b: verb('clar', 'ify'),
  why: ['Clearify is not a word.', 'To clarify is to make something clear.'],
  thinking: 'Say it aloud',
  answer: 'B', reply: "It's B.",
  tip: 'A word can change a little when it gets a suffix, so check a dictionary.', remember: 'Check the spelling',
});
