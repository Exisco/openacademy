// One idea: an invention's impact is what changes for people, so compare before and now.
// Eyeglasses are not in the lesson, its practice or its exam.
const glasses = (color) => together(...[-46, 46].map((x) => trail(ellipse(x, 0, 36, 30), color, 9)), trail(along('M-11 -6Q0 -16 11 -6'), color, 9), trail(along('M-82 -6L-112 -18'), color, 9), trail(along('M82 -6L112 -18'), color, 9));
const tree = inTurn(
  shape([[-16, 30], [16, 30], [22, 140], [-22, 140]], 'orange'),
  blob(along('M-20 34C-90 44 -112 -30 -62 -56C-60 -118 60 -118 62 -56C112 -30 90 44 20 34Z'), 'green', .5),
);
const book = together(shape([[-60, -26], [0, -14], [0, 46], [-60, 34]], 'green'), shape([[0, -14], [60, -26], [60, 34], [0, 46]], 'green'));
/** Lolo, with gray hair. The book is far from his eyes before, and close to him now. */
const lolo = (now) => inTurn(
  trail(ellipse(0, 0, 44, 44)),
  together(trail(ellipse(0, 0, 45, 45, 150, 215), 'white', 14), trail(ellipse(0, 0, 45, 45, -35, 30), 'white', 14)),
  together(...[-15, 15].map((x) => trail(ellipse(x, -4, 3, 4), 'white', 6)), now ? trail(ellipse(0, 10, 18, 14, 160, 20)) : trail(along('M-14 24Q0 14 14 24'))),
  shape([[-34, 52], [34, 52], [38, 170], [-38, 170]], 'blue'),
  together(rule([-28, 72], now ? [44, 116] : [104, 100], 'white', 7), rule([28, 72], now ? [62, 108] : [120, 88], 'white', 7)),
  at(now ? 72 : 156, now ? 82 : 66, .8, book),
  together(rule([-18, 172], [-18, 226], 'white', 7), rule([18, 172], [18, 226], 'white', 7)),
);

lesson({
  boards: [
    { title: 'Inventions around us', lines: [
      ['Look around. What did people make?'],
      ['A tree grows by itself.', during(0, .8, at(300, 320, 1.25, tree))],
      ['So it is not an invention.', during(0, .7, label('not an invention', 300, 580, 'green', 50))],
      ['People made eyeglasses, using what they know about light.', during(0, .6, at(900, 330, 1.35, glasses('yellow')))],
      ['They are an invention.', during(0, .7, label('an invention', 900, 580, 'yellow', 50))],
    ] },
    { title: 'What changed for people?', lines: [
      ['Before, Lolo could not see small letters.', during(0, .3, label('Before', 300, 170, 'orange', 60)), during(.2, 1, at(270, 260, 1, lolo(false)))],
      ['It was hard for him to read.', during(0, .7, label('hard to read', 300, 555, 'white', 48))],
      ['Now, he has eyeglasses.', during(0, .3, label('Now', 880, 170, 'green', 60)), during(.1, .8, at(870, 260, 1, lolo(true))), during(.7, 1, at(870, 257, .38, glasses('yellow')))],
      ['He can read stories again!', during(0, .7, label('can read again', 880, 555, 'white', 48))],
      ['That change is the impact.', during(0, .8, label('impact: what changes for people', 600, 660, 'yellow', 54))],
      ['Some changes are new problems. Eyeglasses can break, and they cost money.'],
    ] },
  ],
  turn: [
    ['Find an invention at home.', label('Find an invention at home.', 640, 240, 'white', 54)],
    ['What did people do before it?', label('Before?', 400, 390, 'orange', 72)],
    2,
    ['What is different now?', label('Now?', 880, 390, 'green', 72)],
    2,
    ['Ask someone older. They may remember!', during(0, .8, label('Ask someone older!', 610, 560, 'yellow', 58))],
  ],
});
