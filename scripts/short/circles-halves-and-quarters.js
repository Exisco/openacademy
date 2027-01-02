// The strips of B are all equally wide, so B is often the first guess. But the two at the ends are smaller.
// The lesson shows only a circle cut into two uneven parts, and no question has strips or a slanted cross.
const R = 104, X = 375, Y = 122;
const round = () => { disc(X, Y, R + 4, INK); disc(X, Y, R - 4, '#ffdf8a'); };
/** One strip of the circle, filled. */
const strip = (from, to, color) => { g.save(); g.beginPath(); g.arc(X, Y, R - 4, 0, 7); g.clip(); g.fillStyle = color; g.fillRect(X + from, 0, to - from, 260); g.restore(); };

puzzle({
  question: 'Which cuts are fair?',
  hint: 'Four children share one round pancake. A, or B?',
  a: (p, color) => {
    round();
    const d = (R - 4) * Math.SQRT1_2;
    sketch(`M${X - d} ${Y - d}L${X + d} ${Y + d}M${X + d} ${Y - d}L${X - d} ${Y + d}`, INK, 8);
    if (p > .2) text('4 parts, same size', 375, 270, 46, color, 410);
  },
  b: (p, color) => {
    round();
    if (p > .2) { strip(-R, -R / 2, '#ff9d9d'); strip(R / 2, R, '#ff9d9d'); }
    const h = (R - 4) * Math.sqrt(3) / 2;
    sketch(`M${X - R / 2} ${Y - h}V${Y + h}M${X} ${Y - R + 4}V${Y + R - 4}M${X + R / 2} ${Y - h}V${Y + h}`, INK, 8);
    if (p > .2) text('The ends are small!', 375, 270, 46, color, 410);
  },
  why: ['In A, all four parts are the same size.', 'In B, the two end parts are smaller.'],
  thinking: 'Same size?',
  answer: 'A', reply: "It's A!",
  tip: 'Four parts of the same size are quarters.', remember: 'Same size!',
});
