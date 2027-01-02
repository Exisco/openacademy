// B has more fish, and they are all of one kind, so it is often the first guess. But the lesson says to sort by kind and by size.
// No practice or exam question asks about sorting.
const one = (x, y, size) => placed(x, y, size, () => { inked('M40 0L74 -24V24Z', '#ffb3b3', 6); inked('M-52 0C-36 -36 24 -36 46 0C24 36 -36 36 -52 0Z', '#ffb3b3', 6); disc(-28, -6, 5, INK); });
const tray = (list, told) => (p, color) => { inked('M176 24H574V200H176Z', '#dff3ff', 8); list.forEach((f) => one(...f)); if (p > .2) text(told, 375, 262, 46, color, 410); };

puzzle({
  question: 'Which tray is well sorted?',
  hint: 'Look at the kind of fish, and at the size.',
  a: tray([[266, 70, .85], [450, 70, .85], [266, 152, .85], [450, 152, .85]], 'same kind, same size'),
  b: tray([[270, 82, 1.15], [400, 54, .5], [500, 62, .72], [226, 166, .5], [350, 156, .72], [480, 146, 1.05]], 'big and small together'),
  why: ['In A, the fish are of the same kind and the same size.', 'B has more fish, but big and small ones are mixed.'],
  thinking: 'Same size?',
  answer: 'A', reply: "It's A.",
  tip: 'Before selling, put fish of the same kind and size together.', remember: 'Kind and size',
});
