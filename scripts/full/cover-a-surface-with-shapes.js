// The lesson's own Kuya Nilo, with another tray. One idea: count the tiles along each side, and other shapes follow from the square.
// A tray of 54 by 27 with 9 cm tiles is not in the lesson, its practice or its exam.
const U = 55;
const quad = (x, y, w, h, color) => shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], color);
const cells = (draw) => inTurn(...[0, 1, 2].map((r) => together(...[0, 1, 2, 3, 4, 5].map((c) => draw(c, r)).filter(Boolean))));
const squares = (x, y) => cells((c, r) => quad(x + c * U, y + r * U, U, U, 'blue'));
const oblongs = (x, y) => cells((c, r) => c % 2 === 0 && quad(x + c * U, y + r * U, 2 * U, U, 'orange'));
const halves = (x, y) => cells((c, r) => { const a = x + c * U, b = y + r * U; return together(shape([[a, b], [a + U, b], [a, b + U]], 'green'), shape([[a + U, b], [a + U, b + U], [a, b + U]], 'pink')); });
const W = 170, H = 130, A = 60;
const up = (x, y) => shape([[x, y], [x + W, y], [x + A, y - H]], 'green');
const down = (x, y) => shape([[x + W, y], [x + A, y - H], [x + A + W, y - H]], 'pink');

lesson({
  boards: [
    { title: 'One tray, three kinds of tile', lines: [
      ['Kuya Nilo covers a tray that is fifty-four centimeters long and twenty-seven wide.', during(.1, .6, trail([[70, 190], [70 + 6 * U, 190], [70 + 6 * U, 190 + 3 * U], [70, 190 + 3 * U], [70, 190]], 'white', 8)), during(.5, .9, label('54 cm by 27 cm', 235, 165, 'white', 44))],
      ['His square tiles have nine-centimeter sides, so six fit in a row, and there are three rows.', during(.1, .8, squares(70, 190))],
      ['Six times three is eighteen tiles.', during(.1, .8, label('6 × 3 = 18', 235, 440, 'blue', 56))],
      ['Two squares make one rectangle, so he needs half as many.', during(.1, .7, oblongs(475, 190)), during(.6, 1, label('18 ÷ 2 = 9', 640, 440, 'orange', 56))],
      ['Cut each square from corner to corner, and he needs twice as many triangles.', during(.1, .7, halves(880, 190)), during(.6, 1, label('18 × 2 = 36', 1045, 440, 'green', 56))],
    ] },
    { title: 'Any triangle works', lines: [
      ['Even a slanted triangle can cover a surface.', during(.1, .8, up(150, 330))],
      ['Give the next copy a half turn, so that matching sides touch.', during(.2, .8, down(150, 330))],
      ['Go on, and you get a straight row.', during(0, .8, inTurn(...[1, 2, 3].flatMap((i) => [up(150 + i * W, 330), down(150 + i * W, 330)])))],
      ['Slide the row down, and there are no gaps and no overlaps.', during(.1, .7, together(...[0, 1, 2, 3].flatMap((i) => [up(150 + i * W, 330 + H + 4), down(150 + i * W, 330 + H + 4)]))), during(.6, 1, label('no gaps, no overlaps', 540, 560, 'yellow', 58))],
    ] },
  ],
  turn: [
    ['Look at a tiled floor, a wall or a woven mat.', during(0, .8, label('Look at a floor, a wall or a mat.', 640, 280, 'white', 56))],
    ['Which shape repeats?', during(0, .8, label('Which shape repeats?', 640, 400, 'yellow', 58))],
    ['Does it slide, or does it turn?', during(0, .8, label('Does it slide, or turn?', 640, 520, 'green', 58))],
    1.5,
  ],
});
