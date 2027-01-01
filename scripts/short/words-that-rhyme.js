// Snail and snake look and start alike, so A is the tempting guess. Only snake and cake end alike.
const YELLOW = '#ffce3d', LEAF = '#2fa866';
const line = (color, width, ...points) => { g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color; g.beginPath(); points.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); };
const path = (d, fill, width = 6) => { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (width) { g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(p); } };
const at = (x, y, draw) => { g.save(); g.translate(x, y); draw(); g.restore(); };

// Each is about 170 wide, with its middle at 0, 0.
const snake = () => {
  const body = Array.from({ length: 49 }, (_, i) => [-80 + i * 2.5, 32 + 20 * Math.sin(i / 48 * Math.PI * 3.5) * Math.min(1, i / 10)]);
  body.push([44, -8], [54, -26]);
  line(INK, 26, ...body); line(LEAF, 15, ...body);
  line(RED, 4, [82, -28], [96, -28], [103, -35]); line(RED, 4, [96, -28], [103, -21]);
  path('M36 -30a24 18 0 1 0 48 0a24 18 0 1 0 -48 0z', LEAF, 5); disc(66, -36, 4.5, INK);
};
const snail = () => {
  path('M-80 52C-50 34 20 40 38 34C48 28 44 0 52 -14C60 -28 84 -22 84 -4C84 24 80 52 50 52Z', '#f2b98a');
  line(INK, 5, [60, -20], [54, -46]); line(INK, 5, [74, -20], [80, -46]); disc(54, -48, 6, INK); disc(80, -48, 6, INK);
  disc(68, -4, 4, INK);
  disc(-14, 2, 46, INK); disc(-14, 2, 40, '#e2703a');
  g.lineWidth = 6; g.strokeStyle = INK; g.beginPath();
  for (let a = 0; a <= 4 * Math.PI; a += .15) g.lineTo(-14 + (4 + 2.5 * a) * Math.cos(a), 2 + (4 + 2.5 * a) * Math.sin(a));
  g.stroke();
};
const cake = () => {
  path('M-66 -4V44C-66 62 66 62 66 44V-4Z', '#ffe2a8');
  path('M-66 -4C-66 -26 66 -26 66 -4C66 20 33 20 33 4C33 24 0 24 0 4C0 24 -33 24 -33 4C-33 20 -66 20 -66 -4Z', '#f58ab0');
  line(INK, 12, [0, -20], [0, -42]); line('#fff', 5, [0, -20], [0, -42]); path('M0 -68C10 -56 8 -48 0 -48C-8 -48 -10 -56 0 -68Z', YELLOW, 4);
};

/** A word centered on x. A yellow band grows behind its first or last letters while p goes to 1. */
function word(letters, x, from, to, p) {
  g.font = '62px Short';
  const wide = (part) => g.measureText(part).width, left = x - wide(letters) / 2;
  if (p > 0) card(left + wide(letters.slice(0, from)) - 3, 196, (wide(letters.slice(from, to)) + 6) * p, 66, 10, YELLOW);
  g.fillStyle = INK; g.fillText(letters, left, 248);
}

puzzle({
  question: 'Which two rhyme?',
  hint: 'Say the words out loud. A, or B?',
  a: (p) => {
    at(262, 106, snail); at(474, 106, snake);
    word('snail', 262, 0, 2, seg(p, .3, .6)); word('snake', 474, 0, 2, seg(p, .6, .9));
  },
  b: (p) => {
    at(252, 106, snake); at(480, 106, cake);
    word('snake', 252, 2, 5, seg(p, .3, .6)); word('cake', 480, 1, 4, seg(p, .6, .9));
  },
  why: ['Snail and snake start the same.', 'Snake and cake end the same.'],
  thinking: 'Listen!',
  answer: 'B', reply: "It's B!",
  tip: 'Words that rhyme end with the same sound!', remember: 'Same ending!',
});
