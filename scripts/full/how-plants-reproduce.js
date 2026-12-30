// One idea: many plants can make new ones in two ways, from seeds or from a part of the parent.
// Watermelon and cassava are not in the lesson, its practice or its exam.
const petals = (color) => together(...[0, 72, 144, 216, 288].map((a) => at(0, 0, 1, blob(ellipse(0, -30, 17, 24), color, .5), { turn: a })), blob(ellipse(0, 0, 13, 13), 'orange', .8));
const bee = inTurn(blob(ellipse(0, 0, 32, 21), 'yellow', .6), together(rule([-8, -18], [-8, 18], 'white', 6), rule([9, -17], [9, 17], 'white', 6)), together(trail(ellipse(-10, -34, 14, 18), 'white', 5), trail(ellipse(14, -34, 14, 18), 'white', 5)));
const pollen = together(...[[-30, 12], [-10, -4], [12, 14], [34, -2], [54, 12]].map(([x, y]) => blob(ellipse(x, y, 5, 5), 'yellow', 1)));
const melon = inTurn(blob(along('M-110 -30H110C104 60 50 96 0 96C-50 96 -104 60 -110 -30Z'), 'red', .5), trail(along('M-122 -30C-116 72 -54 110 0 110C54 110 116 72 122 -30'), 'green', 10), together(...[[-60, 4], [-20, 8], [22, 6], [62, 4], [-36, 46], [4, 52], [42, 44]].map(([x, y]) => blob(along(`M${x} ${y - 9}C${x + 8} ${y} ${x + 6} ${y + 9} ${x} ${y + 9}C${x - 6} ${y + 9} ${x - 8} ${y} ${x} ${y - 9}`), 'white', .9))));
const LEAF = 'M0 0C16 -40 60 -50 92 -34C78 0 36 18 0 0';
const sprout = inTurn(trail(along('M0 90C4 50 -4 20 0 -20'), 'green', 9), together(at(0, -20, .8, blob(along(LEAF), 'green', .5)), at(0, -20, .8, blob(along(LEAF), 'green', .5), { flip: true })), together(...['M0 90C-10 110 -30 116 -40 136', 'M0 90C2 112 0 124 4 142', 'M0 90C12 110 30 114 42 134'].map((d) => trail(along(d), 'orange', 6))));
const next = (a, b, y) => (p) => arrow([a, y], [b, y], p, { color: C.white, width: 7 });
const soil = (a, b, y) => rule([a, y], [b, y], 'orange', 6);
/** A piece of cassava stem with its little buds, and the leaves and roots that grow from it. 0, 0 is where it comes out of the soil. */
const piece = inTurn(shape([[-15, -110], [15, -110], [15, 60], [-15, 60]], 'orange'), together(...[-80, -40, 0].map((y, i) => trail(ellipse(i % 2 ? 15 : -15, y, 6, 6), 'white', 6))));
const leafy = together(...[-60, -30, 0, 30, 60].map((a) => at(0, 0, 1, blob(ellipse(0, -44, 11, 34), 'green', .5), { turn: a })));
const grown = together(at(-4, -118, 1, leafy), at(-30, -76, .7, leafy, { turn: -60 }), at(30, -46, .7, leafy, { turn: 60 }));
const roots = together(...['M0 60C-14 80 -50 84 -66 106', 'M0 60C-4 84 -14 96 -16 116', 'M0 60C10 82 24 94 30 114', 'M0 60C16 78 52 80 70 100'].map((d) => trail(along(d), 'yellow', 7)));

lesson({
  boards: [
    { title: 'From seeds', lines: [
      ['Many plants make new plants from seeds. Watermelon is one of them.', during(.3, .8, together(at(170, 250, 1, petals('yellow')), at(440, 250, 1, petals('yellow'))))],
      ['First, a bee carries pollen from one flower to another. This is pollination.', during(.1, .4, at(305, 210, 1, bee)), during(.3, .6, at(295, 275, 1, pollen)), during(.6, 1, label('1. pollination', 300, 400, 'yellow', 42))],
      ['Then parts of the flower join and seeds form. The fruit grows around them.', during(0, .2, next(520, 610, 240)), during(.1, .6, at(760, 215, 1, melon)), during(.6, 1, label('2. seed production', 745, 400, 'red', 42))],
      ['A seed that lands in a good place can sprout.', during(0, .2, next(910, 990, 240)), during(.2, .7, at(1100, 210, 1, sprout)), during(.7, 1, label('3. growth', 1110, 400, 'green', 42))],
      ['Plants from seeds can differ from their parents.', during(.1, .8, label('From seeds: the new plants can differ.', 600, 560, 'white', 52))],
    ] },
    { title: 'From a part of the plant', lines: [
      ['Some plants have another way. This is a piece of cassava stem.', during(.3, 1, at(230, 375, 1.1, piece)), during(.6, 1, label('stem', 230, 520, 'orange', 48))],
      ['A farmer plants it in moist soil.', during(0, .3, next(330, 430, 360)), during(.2, .5, soil(490, 850, 375)), during(.4, .9, at(670, 375, 1.1, piece))],
      ['Soon, roots and leaves grow. No seed is needed!', during(0, .4, at(670, 375, 1.1, roots)), during(.4, .8, at(670, 375, 1.1, grown)), during(.6, 1, label('no seed needed!', 670, 565, 'yellow', 48))],
      ['This is called vegetative propagation.', during(0, .8, from('vegetative', 900, 260, 'green', 50)), during(.3, 1, from('propagation', 900, 320, 'green', 50))],
      ['The new plant is almost the same as its parent, because it grew from a part of it.', during(.1, .7, label('From a part: almost the same as the parent.', 600, 640, 'white', 48))],
    ] },
  ],
  turn: [
    ['Look at a plant near you.', label('Look at a plant near you.', 640, 270, 'white', 56)],
    ['Did it grow from a seed, or from a part of another plant?', during(0, .9, label('From a seed, or from a part?', 640, 400, 'yellow', 58))],
    ['Ask the person who planted it.', during(0, .8, label('Ask the person who planted it.', 640, 530, 'green', 54))],
    1,
  ],
});
