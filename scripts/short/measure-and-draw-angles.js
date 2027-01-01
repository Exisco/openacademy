// A has the longer lines, so it is often the first guess. But B opens wider. Neither angle is one to measure in the lesson, its practice or its exam.
const angle = (x, y, long, degrees) => (p, color) => {
  const end = (far, turn) => `${x + far * Math.cos(turn * Math.PI / 180)} ${y - far * Math.sin(turn * Math.PI / 180)}`;
  if (p > 0) { g.fillStyle = color; g.globalAlpha *= .25 * p; g.fill(new Path2D(`M${x} ${y}L${end(56, 0)}A56 56 0 0 0 ${end(56, degrees)}Z`)); g.globalAlpha /= .25 * p; }
  sketch(`M${end(56, 0)}A56 56 0 0 0 ${end(56, degrees)}`, color, 7);
  sketch(`M${end(long, 0)}L${x} ${y}L${end(long, degrees)}`, INK, 11);
  if (p > .3) text(`${degrees}°`, degrees > 90 ? 500 : 470, degrees > 90 ? 110 : 120, 76, color);
};

puzzle({
  question: 'Which angle is wider?',
  hint: 'Look at how each one opens. A, or B?',
  a: angle(200, 250, 230, 75),
  b: angle(340, 220, 100, 95),
  why: ['A has long lines, but it opens only 75 degrees.', 'B has short lines, but it opens 95 degrees!'],
  thinking: 'Not the lines!',
  answer: 'B', reply: "It's B!",
  tip: 'Longer lines do not make an angle wider!', remember: 'See how it opens',
});
