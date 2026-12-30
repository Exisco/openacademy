// B looks like a diamond, so A is often the first guess. But A leans, and B is a square that was turned. The practice and the exam show no turned square.
const four = (corners, fill) => inked(`M${corners.map((c) => c.join(' ')).join('L')}Z`, fill, 8);
/** A small square at a corner shows that it is a right angle. */
const mark = ([x, y], [u, v], [s, t], color) => {
  const to = (a, b) => { const long = Math.hypot(a - x, b - y); return [(a - x) / long * 28, (b - y) / long * 28]; }, [i, j] = to(u, v), [k, l] = to(s, t);
  sketch(`M${x + i} ${y + j}L${x + i + k} ${y + j + l}L${x + k} ${y + l}`, color, 6);
};
const LEANS = [[285, 214], [441, 214], [483, 64], [327, 64]], TURNED = [[375, 18], [495, 138], [375, 258], [255, 138]];

puzzle({
  question: 'Which one is a square?',
  hint: 'All the sides are equal. A, or B?',
  a: (p, color) => {
    four(LEANS, '#ffd9a8');
    // The corner of a sheet of paper doesn't fit, because the side leans away from it.
    if (p > .2) { sketch('M285 214V54', color, 7, [14, 14]); text('leans', 520, 250, 46, color); }
  },
  b: (p, color) => {
    four(TURNED, '#b9dcff');
    if (p > .2) TURNED.forEach((c, i) => mark(c, TURNED[(i + 1) % 4], TURNED[(i + 3) % 4], color));
  },
  why: ['A leans, so its corners are not square.', 'B has four square corners. It is only turned!'],
  thinking: 'Check corners!',
  answer: 'B', reply: "It's B!",
  tip: 'Turning a square does not change its name!', remember: 'Still a square',
});
