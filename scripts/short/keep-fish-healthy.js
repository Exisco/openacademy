// A has more fish, so it is often the first guess. But its fish have more room. These numbers are not in the lesson, its practice or its exam.
const small = () => { inked('M14 0L30 -11V11Z', '#ff8a1f', 4); inked('M-24 0C-14 -15 10 -15 20 0C10 15 -14 15 -24 0Z', '#ffb871', 4); disc(-13, -3, 3, INK); };
/** A pond from above, in squares of one meter, with the same number of fish in each square. */
const pond = (wide, high, places) => (p, color) => {
  const S = 104, left = 375 - wide * S / 2, top = 30 + (2 - high) * S / 2;
  g.fillStyle = '#bfe6ff'; g.fillRect(left, top, wide * S, high * S);
  for (let i = 0; i < wide * high; i++) places.forEach(([x, y]) => placed(left + (i % wide) * S + x, top + Math.floor(i / wide) * S + y, .92, small, i % 2 === 1));
  for (let i = 1; i < wide; i++) sketch(`M${left + i * S} ${top}V${top + high * S}`, '#fff', 5);
  for (let i = 1; i < high; i++) sketch(`M${left} ${top + i * S}H${left + wide * S}`, '#fff', 5);
  sketch(`M${left} ${top}H${left + wide * S}V${top + high * S}H${left}Z`, INK, 7);
  if (p > .3) { sketch(`M${left} ${top}h${S}v${S}h${-S}Z`, color, 10); }
  if (p > .3 && high === 1) text(`${places.length} in each square`, 375, 236, 44, color, 400);
  if (p > .3 && high === 2) { g.globalAlpha *= .92; card(left + S + 14, top + S - 34, wide * S - S - 28, 68, 14, '#fff'); g.globalAlpha /= .92; text(`${places.length} in each`, left + S / 2 + wide * S / 2, top + S + 15, 44, color, wide * S - S - 40); }
};

puzzle({
  question: 'Which is more crowded?',
  hint: 'Each square is one square meter. Pond A, or pond B?',
  a: pond(4, 2, [[36, 34], [66, 74]]),
  b: pond(2, 1, [[34, 24], [70, 24 + 19], [34, 62], [70, 81]]),
  why: ['A has sixteen fish, but only two in each square.', 'B has just eight fish, but four in each square.'],
  thinking: 'Count one square',
  answer: 'B', reply: "It's B.",
  tip: 'Crowded fish are stressed, so they get sick more easily.', remember: 'Give them room',
});
