// A slice with a round side against a thin, tilted triangle. The slice looks more like the triangle in a book, but B is the real one.
const shape = (path, color) => { g.fillStyle = color; g.globalAlpha *= .3; g.fill(path); g.globalAlpha /= .3; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = color; g.stroke(path); };
const ORANGE = '#e07a00', PURPLE = '#6d3fc0';
const slice = new Path2D('M375 252 L262 88 Q375 -28 488 88 Z'), roundSide = new Path2D('M262 88 Q375 -28 488 88');
const corners = [[195, 215], [540, 60], [450, 240]], tilted = new Path2D('M195 215 L540 60 L450 240 Z');

puzzle({
  question: 'Which is a triangle?',
  hint: 'Look at the sides. A, or B?',
  a: (p) => {
    shape(slice, ORANGE);
    if (p > .3) { g.save(); g.globalAlpha *= seg(p, .3, .6); g.lineWidth = 16; g.lineCap = 'round'; g.strokeStyle = RED; g.stroke(roundSide); g.restore(); }
  },
  b: (p) => {
    shape(tilted, PURPLE);
    corners.forEach(([x, y], i) => {
      const [u, v] = corners[(i + 1) % 3], q = seg(p, .25 + i * .2, .4 + i * .2);
      if (q <= 0) return;
      g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = GREEN; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (u - x) * q, y + (v - y) * q); g.stroke();
      const [nx, ny] = [[-14, -26], [40, 18], [-12, 44]][i];
      text(String(i + 1), (x + u) / 2 + nx, (y + v) / 2 + ny + 6, 50 * pop(q), INK);
    });
  },
  why: ['A has a round side.', 'B has three straight sides.'],
  thinking: 'Look closely!',
  answer: 'B', reply: "It's B!",
  tip: 'Shapes can turn, so count the straight sides!', remember: '3 straight sides',
});
