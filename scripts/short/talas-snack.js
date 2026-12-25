// Tala with both mangoes against one mango each. Both children smile in both cards, so only the mangoes tell who shares.
const PINK = '#d6347b', SKIN = '#c98a5a';
const line = (color, width, ...points) => { g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color; g.beginPath(); points.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); };
/** A child whose head is at x and y, 112 tall. `hand` is where the raised arm ends. */
function child(x, y, color, bunches, hand) {
  line(INK, 9, [x - 11, y + 72], [x - 11, y + 92]); line(INK, 9, [x + 11, y + 72], [x + 11, y + 92]);
  if (bunches) { disc(x - 30, y - 4, 12, INK); disc(x + 30, y - 4, 12, INK); }
  g.fillStyle = color; g.beginPath(); g.moveTo(x - 14, y + 20); g.lineTo(x + 14, y + 20); g.lineTo(x + (bunches ? 32 : 23), y + 76); g.lineTo(x - (bunches ? 32 : 23), y + 76); g.fill();
  line(SKIN, 9, [x + Math.sign(hand[0] - x) * 14, y + 34], hand);
  disc(x, y, 26, INK); g.fillStyle = SKIN; g.beginPath(); g.ellipse(x, y + 5, 22, 20, 0, 0, 7); g.fill();
  disc(x - 8, y + 3, 3, INK); disc(x + 8, y + 3, 3, INK);
  g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.arc(x, y + 8, 8, .3, Math.PI - .3); g.stroke();
}
const BODY = new Path2D('M20 50C4 80 24 112 62 113c24 1 36-9 58-7 9 1 12-8 6-15C113 76 110 32 66 29 46 28 30 33 20 50z');
const STEM = new Path2D('M50 31C50 20 54 14 60 10'), LEAF = new Path2D('M54 24C64 4 88 2 104 10 94 26 74 32 54 24z');
/** A mango with its middle at x and y. It grows and settles while p goes to 1. */
function mango(x, y, p) {
  const k = .5 * (1 + .3 * Math.sin(Math.PI * p));
  g.save(); g.translate(x - 70 * k, y - 70 * k); g.scale(k, k); g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK;
  g.fillStyle = '#ffb31a'; g.fill(BODY); g.stroke(BODY); g.stroke(STEM); g.fillStyle = '#2fa866'; g.fill(LEAF); g.stroke(LEAF);
  g.restore();
}
/** Draws a card's scene bigger, so that it fills the card. */
const big = (draw) => (p) => { g.save(); g.translate(160, 64); g.scale(1.22, 1.22); g.translate(-190, -66); draw(p); g.restore(); };
const tala = (left, right) => { child(275, 92, PINK, true, left); child(275, 92, PINK, true, right); };

puzzle({
  question: 'Which Tala shares?',
  hint: 'Look at Tala and Omar. A, or B?',
  a: big((p) => {
    tala([222, 150], [328, 150]); child(490, 92, BLUE, false, [468, 176]);
    mango(208, 134, seg(p, .2, .5)); mango(342, 134, seg(p, .5, .8));
  }),
  b: big((p) => {
    tala([222, 150], [312, 160]); child(490, 92, BLUE, false, [437, 150]);
    mango(208, 134, seg(p, .2, .5)); mango(423, 134, seg(p, .5, .8));
  }),
  why: ['In A, Tala keeps them all.', 'In B, Omar has some too.'],
  thinking: 'Look closely!',
  answer: 'B', reply: "It's B!",
  tip: 'Sharing means a friend has some too!', remember: 'Omar has some!',
});
