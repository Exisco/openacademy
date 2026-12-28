// Family A sells more, so it is the first guess. But what they earn is what is left after the costs. The numbers are not in the lesson or its exam.
const fish = () => { inked('M-54 0L-98 -32C-88 -12 -88 12 -98 32Z', '#7fb8ff', 9); inked('M-62 0C-36 -46 36 -44 66 0C36 44 -36 46 -62 0Z', '#7fb8ff', 9); disc(36, -8, 7, INK); };
const row = (name, number, y, color = INK) => {
  g.font = '42px Short'; g.fillStyle = color; g.textAlign = 'left'; g.fillText(name, 290, y);
  g.textAlign = 'right'; g.fillText(number, 580, y); g.textAlign = 'left';
};
const family = (catches, sold, costs, left, color) => (p) => {
  for (let i = 0; i < catches; i++) placed(224, 142 + (i - (catches - 1) / 2) * 50, .56, fish);
  row('sold', sold, 72); row('costs', `- ${costs}`, 130);
  sketch('M290 152H580', INK, 5);
  if (p > .3) row('earned', left, 214, color);
};

puzzle({
  question: 'Who earned more?',
  hint: 'Two families raise fish to sell. A, or B?',
  a: family(4, '9,000', '8,000', '1,000', RED),
  b: family(2, '5,000', '2,000', '3,000', GREEN),
  why: ['A earned one thousand pesos.', 'B earned three thousand pesos.'],
  thinking: 'What is left?',
  answer: 'B', reply: "It's B!",
  tip: 'Earnings are what is left after the costs!', remember: 'Check the costs!',
});
