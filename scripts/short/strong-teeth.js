// The front teeth of A shine, so A is often the first guess. But food hides on a tooth at the side. No practice or exam question shows two mouths.
const mouth = () => {
  inked('M184 62Q375 -4 566 62Q540 220 375 224Q210 220 184 62Z', '#c2455f', 8);
  for (const [x, y, w, h] of [[214, 64, 44, 46], [262, 52, 50, 56], [316, 44, 56, 66], [378, 44, 56, 66], [438, 52, 50, 56], [492, 64, 44, 46]]) inked(`M${x} ${y}H${x + w}V${y + h - 14}Q${x + w} ${y + h} ${x + w - 14} ${y + h}H${x + 14}Q${x} ${y + h} ${x} ${y + h - 14}Z`, '#fff', 5);
  inked('M290 200Q375 138 460 200Q375 232 290 200Z', '#ff9db8', 5);
};
const star = (x, y) => inked(`M${x} ${y - 24}L${x + 7} ${y - 7}L${x + 24} ${y}L${x + 7} ${y + 7}L${x} ${y + 24}L${x - 7} ${y + 7}L${x - 24} ${y}L${x - 7} ${y - 7}Z`, '#ffce3d', 4);

puzzle({
  question: 'Which teeth are clean?',
  hint: 'Look at every tooth. A, or B?',
  a: (p, color) => { mouth(); star(344, 74); star(408, 74); for (const [x, y] of [[506, 84], [522, 96], [502, 100]]) disc(x, y, 9, '#4f9a2f'); if (p > .2) { g.lineWidth = 9; g.strokeStyle = color; g.beginPath(); g.arc(514, 90, 42, 0, 7); g.stroke(); text('Food is here!', 375, 268, 46, color, 400); } },
  b: (p, color) => { mouth(); if (p > .2) text('Every tooth is clean.', 375, 268, 46, color, 400); },
  why: ['In A, the front shines. But food hides at the side!', 'In B, every tooth is clean.'],
  thinking: 'Every tooth?',
  answer: 'B', reply: "It's B!",
  tip: 'Brush the front, the back and the top!', remember: 'Every side!',
});
