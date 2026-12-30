// A leaf looks fresh and alive, so A is often the first guess. But sugarcane grows from its stem. It is not in the lesson, its practice or its exam.
const soil = () => { inked('M170 196C240 184 500 184 580 196V262H170Z', '#a9713f', 6); };
const leaf = (p) => {
  soil();
  const dry = seg(p, .2, .7);
  g.save(); g.translate(375, 200); g.rotate(.5 * dry);
  inked('M0 0C-34 -60 -30 -130 24 -180C40 -120 36 -50 0 0Z', dry > .5 ? '#c9a45c' : '#5dbb4a'); sketch('M0 0C6 -60 10 -110 22 -170', INK, 5); g.restore();
};
const stem = (p) => {
  soil();
  const up = seg(p, .15, .8);
  if (up > 0) [[-44, 0], [30, 1]].forEach(([x, i]) => placed(375 + x, 172, up * (i ? 1 : .8), () => { inked('M-8 0C-10 -60 -34 -96 -60 -116C-26 -112 0 -84 4 -50C8 -92 36 -120 66 -126C36 -96 18 -60 10 0Z', '#5dbb4a', 6); }));
  if (up > .3) sketch('M320 214q-12 18 -22 34M352 216q0 18 -6 36M404 216q2 18 8 34M438 212q12 16 24 30', '#fff', 7);
  inked('M282 164H470V214H282Z', '#c7a0d8'); sketch('M330 164V214M378 164V214M426 164V214', INK, 6);
};

puzzle({
  question: 'How do you grow sugarcane?',
  hint: 'Plant one of its leaves, or a piece of its stem?',
  a: leaf,
  b: stem,
  why: ["A dries up. Sugarcane doesn't grow from its leaves.", 'B has buds, so it can grow shoots and roots.'],
  thinking: 'Which part?',
  answer: 'B', reply: "It's B.",
  tip: 'Many plants can grow from a part, but not from every part.', remember: 'The right part',
});
