// Both papers are folded, so they look equally strong. The way that the folds go makes the difference, as the lesson says. No question asks about it.
const paperBridge = (across) => (p, color) => {
  // From above: a book on each side, and the paper on top of them.
  for (const x of [170, 480]) inked(`M${x} 30H${x + 100}V206H${x}Z`, '#7fa9ff');
  inked('M220 56H530V180H220Z', '#fff6d8');
  if (across) for (let x = 246; x < 520; x += 26) sketch(`M${x} 58V178`, (x / 26 | 0) % 2 ? '#c9a94a' : INK, 5);
  else for (let y = 77; y < 176; y += 21) sketch(`M222 ${y}H528`, (y / 21 | 0) % 2 ? '#c9a94a' : INK, 5);
  text(p > .2 ? (across ? 'bends easily' : 'like little walls') : (across ? 'folds go across' : 'folds go book to book'), 375, 258, 46, p > .2 ? color : INK, 410);
};

puzzle({
  question: 'Which holds more caps?',
  hint: 'Two paper bridges, seen from above. Only the folds are different!',
  a: paperBridge(true),
  b: paperBridge(false),
  why: ['In A, the paper bends down at a fold.', 'In B, the folds stand like walls, from book to book.'],
  thinking: 'Look at the folds',
  answer: 'B', reply: "It's B!",
  tip: 'If a bridge falls, change one thing, and try again!', remember: 'Try, then change',
});
