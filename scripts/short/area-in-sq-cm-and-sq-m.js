// A is longer, so it is often the first guess. But B covers more squares. 11 by 2 and 7 by 4 are not in the lesson, its practice or its exam.
const SIDE = 35;
const covered = (long, wide, fill) => (p, color) => {
  const x = 375 - long * SIDE / 2, y = 112 - wide * SIDE / 2;
  g.fillStyle = fill; g.fillRect(x, y, long * SIDE, wide * SIDE);
  for (let i = 1; i < long; i++) sketch(`M${x + i * SIDE} ${y}v${wide * SIDE}`, INK, 3);
  for (let i = 1; i < wide; i++) sketch(`M${x} ${y + i * SIDE}h${long * SIDE}`, INK, 3);
  sketch(`M${x} ${y}h${long * SIDE}v${wide * SIDE}h${-long * SIDE}Z`, INK, 7);
  text(p > .2 ? `${long * wide} sq. cm` : `${long} cm by ${wide} cm`, 375, 244, 54, p > .2 ? color : INK, 400);
};

puzzle({
  question: 'Which covers more?',
  hint: 'Each small square is one square centimeter. A, or B?',
  a: covered(11, 2, '#ffd9a8'),
  b: covered(7, 4, '#b9dcff'),
  why: ['A is longer, but it has only twenty-two squares.', 'B has twenty-eight squares!'],
  thinking: 'Count squares!',
  answer: 'B', reply: "It's B!",
  tip: 'For area, multiply both sides. Longer is not always bigger!', remember: 'Length × width',
});
