// Shop signs often put quotation marks around a word to make it stand out, so A is often the first guess. But the marks can warn that the word isn't meant.
// The fish signs are not in the lesson, its practice or its exam.
const fish = (tired) => () => {
  inked('M84 0L132 -36V36Z', '#7fb8ff', 6);
  inked('M-112 0C-70 -52 40 -52 92 0C40 52 -70 52 -112 0Z', '#b9dcff', 6);
  if (tired) { sketch('M-76 -16L-60 0M-60 -16L-76 0', INK, 6); sketch('M-104 14Q-90 4 -78 14', INK, 5); } else { disc(-68, -8, 7, INK); sketch('M-106 8Q-90 18 -78 8', INK, 5); }
};
const sign = (words, tired) => (p) => {
  text(words, 375, 104, 76, INK, 400);
  placed(375, 196, 1, fish(tired && p > .3));
  if (tired && p > .3) [[250, 0], [350, 6], [450, 0]].forEach(([x, y]) => sketch(`M${x} ${146 + y}q-12 -10 0 -20q12 -10 0 -20`, '#7a9a3a', 6));
};

puzzle({
  question: 'Which fish would you buy?',
  hint: 'Look closely at the two signs. A, or B?',
  a: sign('"Fresh" fish', true),
  b: sign('Fresh fish', false),
  why: ['A has quotation marks, as if the writer is joking.', 'B has none, so fresh just means fresh.'],
  thinking: 'See the marks?',
  answer: 'B', reply: "It's B.",
  tip: 'Quotation marks around one word can mean the opposite.', remember: '"Fresh"? Hmm.',
});
