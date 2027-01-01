// You can touch neither, and the rainbow is easier to see, so A is often the first guess. The two are not in the lesson, its practice or its exam.
const rainbow = () => ['#e2574c', '#ffb31a', '#2fa866', '#2f7be0'].forEach((color, i) => sketch(`M${-170 + i * 26} 90A${170 - i * 26} ${160 - i * 26} 0 0 1 ${170 - i * 26} 90`, color, 24));
const cloud = (p) => () => {
  inked('M-120 70C-180 70 -186 -4 -124 -10C-120 -78 -34 -96 -6 -48C40 -84 112 -56 106 0C166 0 170 70 116 70Z', '#dfe9f7');
  if (p > 0) [[-96, 30], [-52, -6], [-40, 40], [4, 10], [48, 38], [56, -16], [96, 34]].forEach(([x, y], i) => { const size = pop(seg(p, .1 + i * .08, .35 + i * .08)); if (size > 0) { disc(x, y, 11 * size, '#2f7be0'); } });
};

puzzle({
  question: 'Which is made of matter?',
  hint: 'You see both in the sky. A, or B?',
  a: (p, color) => { placed(375, 108, .92, rainbow); if (p > .3) text('light', 375, 262, 50, color); },
  b: (p, color) => { placed(382, 120, 1, cloud(p)); if (p > .3) text('water drops', 382, 250, 50, color); },
  why: ['A rainbow is only light. Light has no mass.', 'A cloud is made of tiny drops of water.'],
  thinking: 'Any mass?',
  answer: 'B', reply: "It's B.",
  tip: 'Matter has mass and takes up space, even in a cloud.', remember: 'Mass and space',
});
