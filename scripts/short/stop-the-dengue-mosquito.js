// A river has far more water, so A is often the first guess. But its water moves. The lesson says that a bottle cap of still water is enough.
// No practice or exam question has a river or a bottle cap.
const river = () => { inked('M180 70C260 40 320 110 400 76C470 48 520 84 572 62V196C520 222 470 176 400 204C320 234 260 172 180 200Z', '#8fd0ff', 7); for (const [x, y] of [[226, 106], [350, 128], [460, 112], [270, 158], [410, 168]]) sketch(`M${x} ${y}h56m-16 -13l16 13l-16 13`, '#0b4fd9', 7); };
const bottleCap = () => { inked('M288 92H462V170Q462 184 448 184H302Q288 184 288 170Z', '#e2574c'); for (let x = 312; x < 460; x += 25) sketch(`M${x} 126V176`, INK, 4); g.fillStyle = INK; g.beginPath(); g.ellipse(375, 92, 91, 25, 0, 0, 7); g.fill(); g.fillStyle = '#8fd0ff'; g.beginPath(); g.ellipse(375, 92, 83, 18, 0, 0, 7); g.fill(); };
const place = (draw, words, told) => (p, color) => { draw(); text(p > .2 ? told : words, 375, 258, 46, p > .2 ? color : INK, 410); };

puzzle({
  question: 'Where can mosquitoes grow?',
  hint: 'A fast river, or a bottle cap of rainwater?',
  a: place(river, 'a fast river', 'this water moves'),
  b: place(bottleCap, 'a bottle cap', 'this water is still'),
  why: ['The river is big, but its water moves fast.', 'The water in the cap stays still. That is enough for eggs!'],
  thinking: 'Is it still?',
  answer: 'B', reply: "It's B!",
  tip: 'No still water, no new mosquitoes!', remember: 'No still water',
});
