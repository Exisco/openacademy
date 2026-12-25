// Five big mangoes against seven small ones: size can trick the eye. The lesson and its exam don't use this pair.
const BODY = new Path2D('M20 50C4 80 24 112 62 113c24 1 36-9 58-7 9 1 12-8 6-15C113 76 110 32 66 29 46 28 30 33 20 50z');
const SHINE = new Path2D('M36 60c5-9 13-14 24-15'), STEM = new Path2D('M50 31C50 20 54 14 60 10'), LEAF = new Path2D('M54 24C64 4 88 2 104 10 94 26 74 32 54 24z');
function mango(x, y, size, number, p) {
  const k = size / 128;
  g.save(); g.translate(x - 70 * k, y - 62 * k); g.scale(k, k); g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK;
  g.fillStyle = '#ffb31a'; g.fill(BODY); g.stroke(BODY);
  g.save(); g.lineWidth = 7; g.stroke(STEM); if (p <= 0) { g.strokeStyle = '#fff'; g.stroke(SHINE); } g.restore();
  g.fillStyle = '#2fa866'; g.fill(LEAF); g.stroke(LEAF);
  if (p > 0) text(String(number), 64, 92, 58 * pop(p), INK);
  g.restore();
}
/** Counts the mangoes, then writes how many there are. */
const mangoes = (places, size) => (p, color) => {
  places.forEach(([x, y], i) => mango(x, y, size, i + 1, seg(p, .7 * i / places.length, .7 * (i + .8) / places.length)));
  if (p > .7) text(String(places.length), 100, 240, 104 * pop(seg(p, .7, .95)), color);
};

puzzle({
  question: 'Which has more?',
  hint: 'The big ones, or the small ones?',
  a: mangoes([[235, 72], [375, 72], [515, 72], [305, 208], [445, 208]], 132),
  b: mangoes([[225, 94], [320, 94], [415, 94], [510, 94], [272, 199], [367, 199], [462, 199]], 74),
  why: ['A has five.', 'B has seven.'],
  thinking: "Let's count!",
  answer: 'B', reply: 'B has more!',
  tip: 'Size can trick us, so count!', remember: 'Always count!',
});
