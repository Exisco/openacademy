// One idea: a slide, a flip and a turn move a shape without changing its size, and a flip is drawn by counting from the mirror line.
// The shape with six corners, and a flip with corners 5 and 2 squares from the line, are not in the lesson, its practice or its exam.
const F = [[0, 0], [0, -130], [100, -130], [100, -86], [42, -86], [42, 0]];
const put = (x, y) => F.map(([a, b]) => [x + a, y + b]);
const soft = (p) => p * p * (3 - 2 * p);
/** The shape as it moves. `where` gives a corner's place after part k of the move. */
const moving = (corners, where, color) => (p) => shape(corners.map((c) => where(c, soft(p))), color)(1);
const slideA = put(80, 350), flipA = put(490, 350), turnA = put(1000, 350);
const dashed = (x, top, low, n) => together(...Array.from({ length: n }, (_, i) => { const s = (low - top) / n; return rule([x, top + i * s], [x, top + i * s + s * .6], 'yellow', 7); }));
const names = (move, name, x, color) => together(during(.3, .7, label(move, x, 510, color, 60)), during(.6, 1, label(name, x, 575, 'white', 48)));

const U = 50, GX = (c) => 70 + c * U, GY = (r) => 170 + r * U;
const grid = (p) => { g.save(); g.globalAlpha = .35 * p; for (let c = 0; c <= 14; c++) rule([GX(c), GY(0)], [GX(c), GY(7)], 'white', 2)(1); for (let r = 0; r <= 7; r++) rule([GX(0), GY(r)], [GX(14), GY(r)], 'white', 2)(1); g.restore(); };
const spot = (c, r, color) => blob(ellipse(GX(c), GY(r), 11, 11), color, 1);
const count = (c, r, n, way, color) => inTurn(...Array.from({ length: n }, (_, i) => trail(ellipse(GX(c + way * (i + .5)), GY(r), U / 2, 17, way > 0 ? 180 : 360, way > 0 ? 360 : 180), color, 5)));

lesson({
  boards: [
    { title: 'Three ways to move a shape', lines: [
      ['Move a shape, and in its new place it is called the image.', during(.1, .7, together(shape(slideA, 'white'), shape(flipA, 'white'), shape(turnA, 'white')))],
      ['Slide it, and every corner moves the same distance in the same direction. This is a translation.', during(0, .5, moving(slideA, ([x, y], k) => [x + 175 * k, y], 'blue')), names('slide', 'translation', 220, 'blue')],
      ['Flip it over a mirror line, and the shape is reversed. This is a reflection.', during(0, .2, dashed(620, 170, 420, 8)), during(.2, .6, moving(flipA, ([x, y], k) => [620 + (x - 620) * (1 - 2 * k), y], 'pink')), names('flip', 'reflection', 620, 'pink')],
      ['Turn it around a point that stays still. This is a rotation.', during(0, .2, blob(ellipse(1000, 350, 12, 12), 'red', 1)), during(.2, .6, moving(turnA, ([x, y], k) => { const r = k * Math.PI / 2, a = x - 1000, b = y - 350; return [1000 + a * Math.cos(r) - b * Math.sin(r), 350 + a * Math.sin(r) + b * Math.cos(r)]; }, 'green')), names('turn', 'rotation', 1020, 'green')],
      ['In all three, the size and the shape stay the same.', during(.2, .9, label('same size, same shape', 600, 670, 'yellow', 56))],
    ] },
    { title: 'Draw a flip, corner by corner', lines: [
      ['To draw a flip, count the squares from each corner to the mirror line.', during(0, .3, grid), during(.3, .5, dashed(GX(7), GY(0) - 15, GY(7) + 15, 12)), during(.4, .9, shape([[GX(2), GY(6)], [GX(2), GY(2)], [GX(5), GY(6)]], 'blue'))],
      ['This corner is five squares to the left, so its image is five squares to the right.', during(0, .1, spot(2, 2, 'red')), during(.1, .45, count(2, 2, 5, 1, 'orange')), during(.5, .9, count(7, 2, 5, 1, 'green')), during(.9, 1, spot(12, 2, 'red')), during(.3, .9, from('5 left, 5 right', 820, 260, 'orange', 48))],
      ['This one goes from two squares left to two squares right.', during(0, .1, spot(5, 6, 'red')), during(.1, .4, count(5, 6, 2, 1, 'orange')), during(.5, .8, count(7, 6, 2, 1, 'green')), during(.8, 1, spot(9, 6, 'red')), during(.3, .9, from('2 left, 2 right', 820, 350, 'orange', 48))],
      ['Do the last corner, and join all three.', during(0, .2, spot(12, 6, 'red')), during(.3, 1, shape([[GX(12), GY(6)], [GX(12), GY(2)], [GX(9), GY(6)]], 'pink')), during(.4, 1, from('Join the corners.', 820, 440, 'pink', 48))],
    ] },
  ],
  turn: [
    ['Cut out a paper shape of your own.', during(0, .7, label('Cut out a paper shape.', 640, 280, 'white', 58))],
    ['Slide it, flip it and turn it on the table.', during(0, .8, label('Slide it. Flip it. Turn it.', 640, 400, 'green', 60))],
    ['Which move shows its other side?', during(0, .8, label('Which move shows its other side?', 640, 520, 'yellow', 56))],
    1.5,
  ],
});
