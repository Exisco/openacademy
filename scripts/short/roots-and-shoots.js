// The big plant is the first guess, but its roots are small. The roots are shown from the start, so that a careful look finds the answer.
const LEAF = 'M0 0C14 -40 60 -50 96 -34C80 2 34 18 0 0Z';
/** 0, 0 is where the stem comes out of the soil. */
const plant = (tall, wide, pairs) => {
  sketch(`M0 0V${-tall}`, '#1c8a4a', 10);
  for (let i = 0; i < pairs; i++) for (const flip of [false, true]) placed(0, -tall * (i + .6) / pairs, wide, () => inked(LEAF, '#2fa866', 6), flip);
};
const soil = () => { g.fillStyle = '#c99a6b'; g.beginPath(); g.roundRect(170, 152, 410, 118, 20); g.fill(); sketch('M170 152H580', '#6b4423', 7); };
const roots = (paths, p, color) => { sketch(paths, '#fff4dc', 9); if (p > 0) { g.save(); g.globalAlpha *= p; sketch(paths, color, 12); g.restore(); } };

puzzle({
  question: 'Which is harder to pull?',
  hint: 'You pull each plant out of the soil. A, or B?',
  a: (p) => {
    soil(); roots('M375 154V182M375 160L354 178M375 160L396 178', seg(p, .3, .6), RED);
    placed(375, 152, 1, () => plant(108, .9, 3));
  },
  b: (p) => {
    soil(); roots('M375 154V256M375 160C330 170 290 200 250 206M375 160C420 170 460 200 500 206M375 170C340 200 330 230 300 250M375 170C410 200 420 230 450 250M250 206L206 226M500 206L544 226', seg(p, .3, .6), GREEN);
    placed(375, 152, 1, () => plant(66, .62, 2));
  },
  why: ['A is big, but its roots are small.', 'B has long roots that spread wide.'],
  thinking: 'Look down!',
  answer: 'B', reply: "It's B!",
  tip: 'Roots hold a plant in the soil!', remember: 'Roots hold on!',
});
