// The same two digits, swapped. The tens come first. The lesson and its exam don't use 47 or 74.
const digits = (tens, ones) => (p, color) => {
  const on = seg(p, .3, .6);
  const y = 212 - 32 * on;   // up a little, to make room for the words
  text(tens, 300, y, 200, on > 0 ? color : INK); text(ones, 450, y, 200, INK);
  if (on <= 0) return;
  g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = color; g.beginPath(); g.moveTo(300 - 58 * on, 205); g.lineTo(300 + 58 * on, 205); g.stroke();
  text(`${tens} tens`, 300, 256, 46 * pop(on), color);
};

puzzle({
  question: 'Which is seventy-four?',
  hint: 'Is it A, or is it B?',
  a: digits('4', '7'),
  b: digits('7', '4'),
  why: ['A has four tens. That is forty.', 'B has seven tens. That is seventy.'],
  thinking: 'Look at the tens!',
  answer: 'B', reply: "It's B!",
  tip: 'The tens come first!', remember: 'Tens come first',
});
