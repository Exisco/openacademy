// "Truly grateful" sounds grand, so B is often the first guess. But "we're" is a shortened word, and formal writing uses full words.
// Neither sentence is in the lesson, its practice or its exam.
const letter = (words, told, mark) => (p, color) => {
  inked('M176 22H574V200H176Z', '#f2f6ff', 6);
  if (p > .2 && mark) card(...mark, 10, '#ffc9c9');
  text('Dear Ms. Uy:', 375, 86, 52, INK, 360); text(words, 375, 162, 52, INK, 360);
  if (p > .2) text(told, 375, 260, 46, color, 410);
};

puzzle({
  question: 'Which is fully formal?',
  hint: 'Both greet the reader politely. Check every word.',
  a: letter('Thank you very much.', 'only full words'),
  b: letter("We're truly grateful.", "we're: a short form"),
  why: ['A is simple, and it uses only full words.', 'B sounds grand, but we\'re is a short form of we are.'],
  thinking: 'Full words?',
  answer: 'A', reply: "It's A.",
  tip: 'Formal writing uses full words, and it can still be simple.', remember: 'Use full words',
});
