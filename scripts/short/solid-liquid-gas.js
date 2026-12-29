// The beans pour fast and the shampoo slowly, so A is often the first guess. Neither is in the lesson, its practice or its exam.
const beans = (p) => {
  inked('M190 40L300 26L312 104L214 122Z', '#c98a5a');
  [[322, 92], [344, 112], [358, 140], [372, 168], [386, 150], [346, 78], [396, 190]].forEach(([x, y]) => disc(x, y, 11, '#3f8f3a'));
  sketch('M330 214C360 262 450 262 480 214', INK, 8); [[368, 224], [392, 214], [416, 216], [440, 224], [404, 232]].forEach(([x, y]) => disc(x, y, 11, '#3f8f3a'));
  // One bean, close up: it keeps its own shape.
  const near = pop(seg(p, .2, .6));
  placed(520, 110, near, () => { disc(0, 0, 54, INK); disc(0, 0, 47, '#fff'); inked('M-28 0C-28 -26 28 -26 28 0C28 26 -28 26 -28 0Z', '#3f8f3a', 5); sketch('M-10 -4H12', '#fff', 5); });
};
const shampoo = (p) => {
  inked('M196 30H292V108H196Z', '#c77dd6'); inked('M292 48H322V90H292Z', '#fff');
  sketch('M334 72C362 74 366 110 366 180', '#c77dd6', 20);
  const wide = 60 + 26 * seg(p, .2, .8);
  g.fillStyle = '#c77dd6'; g.beginPath(); g.ellipse(400, 226, wide, 22, 0, 0, 7); g.fill();
  sketch('M286 196C300 268 500 268 514 196', INK, 8);
};

puzzle({
  question: 'Which is a liquid?',
  hint: 'Mung beans, or shampoo? Both of them pour.',
  a: beans,
  b: shampoo,
  why: ['Each bean keeps its own shape, so beans are solids.', 'Shampoo spreads out to fit the bowl.'],
  thinking: 'Same shape?',
  answer: 'B', reply: "It's B.",
  tip: 'Pouring is not enough. Ask if it keeps its own shape!', remember: 'Check the shape',
});
