// Five equal sides look neat, so A is often the first guess. But only the slanted triangle leaves no gaps. No question of the lesson uses a shape with five sides.
/** A shape with equal sides, from one corner. The first side goes in the direction `turn`, in degrees. */
const five = (x, y, turn, side) => {
  let d = `M${x} ${y}`;
  for (let i = 0; i < 4; i++) { const a = (turn + 72 * i) * Math.PI / 180; x += side * Math.cos(a); y += side * Math.sin(a); d += `L${x} ${y}`; }
  return `${d}Z`;
};
const TW = 112, TA = 34, TH = 82;
const leaning = (x, y) => { inked(`M${x} ${y}H${x + TW}L${x + TA} ${y - TH}Z`, '#ffd9a8', 5); };
const turned = (x, y) => { inked(`M${x + TW} ${y}L${x + TA} ${y - TH}H${x + TA + TW}Z`, '#b9dcff', 5); };

puzzle({
  question: 'Which can cover a floor?',
  hint: 'Use copies of one shape, with no gaps. A, or B?',
  a: (p, color) => {
    if (p <= .2) return inked(five(320, 40, 0, 110), '#c9efc0');
    for (const turn of [18, 126, 234]) inked(five(350, 140, turn, 74), '#c9efc0', 6);
    text('gap', 530, 80, 52, color); sketch('M486 78L402 139', color, 7);
  },
  b: (p) => {
    if (p <= .2) return inked('M250 212H480L320 44Z', '#ffd9a8');
    for (const y of [110, 192]) for (const x of [180, 292, 404]) { leaning(x, y + 30); turned(x, y + 30); }
  },
  why: ['A has five equal sides, but its copies leave gaps.', 'Give every second triangle a half turn, and B leaves none.'],
  thinking: 'Any gaps?',
  answer: 'B', reply: "It's B.",
  tip: 'Copies of any triangle can cover a flat surface.', remember: 'Any triangle!',
});
