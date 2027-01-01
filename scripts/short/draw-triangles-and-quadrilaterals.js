// A looks almost like a rectangle, so it is often the first guess. But its bottom is curved. No practice or exam question shows a shape like A.
const drawn = (d, fill, bend, told) => (p, color) => {
  inked(d, fill, 9);
  if (p > .2) { if (bend) sketch(bend, color, 14); text(told, 375, 266, 46, color, 410); }
};

puzzle({
  question: 'Which is a quadrilateral?',
  hint: 'Both shapes are closed. A, or B?',
  a: drawn('M225 34H525V150Q375 246 225 150Z', '#ffd9a8', 'M525 150Q375 246 225 150', 'one side is curved'),
  b: drawn('M232 196L300 30L556 92L440 208Z', '#b9dcff', null, '4 straight sides'),
  why: ['A has three straight sides, but the bottom is curved.', 'B looks odd, but it has four straight sides!'],
  thinking: 'Straight sides?',
  answer: 'B', reply: "It's B!",
  tip: 'Any closed shape with four straight sides is a quadrilateral.', remember: '4 straight sides',
});
