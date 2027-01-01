// Ice is cold, so A is often the first guess. But freezing means that a liquid becomes a solid. The coconut oil is not in the lesson, its practice or its exam.
const ice = (p) => {
  g.fillStyle = '#8fd0ff'; g.beginPath(); g.ellipse(360, 232, 60 + 90 * p, 14 + 8 * p, 0, 0, 7); g.fill();
  placed(360, 226, 1 - .22 * p, () => { inked('M-62 0V-104H42V0Z', '#dff1ff'); inked('M-62 -104L-32 -132H72L42 -104Z', '#f3faff'); inked('M42 0V-104L72 -132V-28Z', '#c4e4fb'); });
  placed(520, 80, 1, () => { for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); sketch('M0 -44V-60', INK, 7); g.restore(); } disc(0, 0, 35, INK); disc(0, 0, 28, '#ffd23e'); });
};
const oil = (p) => {
  inked('M300 66H450V226Q450 250 426 250H324Q300 250 300 226Z', '#fff');
  // Clear and golden at first. It turns white from the bottom up.
  g.save(); g.clip(new Path2D('M306 110H444V224Q444 244 424 244H326Q306 244 306 224Z'));
  g.fillStyle = '#ffd96b'; g.fillRect(300, 110, 150, 140); g.fillStyle = '#f1efe6'; g.fillRect(300, 250 - 140 * seg(p, .1, .7), 150, 140); g.restore();
  sketch('M306 110H444', INK, 5); sketch('M300 66V226Q300 250 324 250H426Q450 250 450 226V66', INK, 8);
  inked('M290 36H460V66H290Z', '#2fa866');
};

puzzle({
  question: 'Which one is freezing?',
  hint: 'Ice in the sun, or coconut oil in a cool room?',
  a: (p, color) => { ice(p); if (p > .4) text('melting', 232, 66, 46, color); },
  b: (p, color) => { oil(p); if (p > .7) text('solid', 530, 190, 50, color); },
  why: ['The ice takes in heat, so it is melting.', 'The oil gives off heat, and becomes solid.'],
  thinking: 'Solid or liquid?',
  answer: 'B', reply: "It's B.",
  tip: 'Freezing means that a liquid becomes a solid.', remember: 'Liquid to solid',
});
