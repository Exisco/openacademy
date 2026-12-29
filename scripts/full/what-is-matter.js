// One idea: matter passes two tests, mass and space. The coconut, the paper bag and the rainbow are not in the lesson, its practice or its exam.
const coconut = together(during(0, .8, blob(ellipse(0, 0, 74, 70), 'orange', .5)), during(.7, 1, together(...[[-20, -24], [14, -30], [0, -4]].map(([x, y]) => trail(ellipse(x, y, 6, 6), 'white', 7)))));
const scale = inTurn(shape([[-130, 0], [130, 0], [110, 26], [-110, 26]], 'white'), shape([[-90, 26], [90, 26], [112, 130], [-112, 130]], 'blue'), trail(ellipse(0, 80, 40, 40), 'white', 5), rule([0, 80], [26, 56], 'red', 6));
const crate = inTurn(shape([[-130, -90], [130, -90], [130, 90], [-130, 90]], 'green'));
const bag = inTurn(blob(along('M-34 -92C-58 -60 -100 -40 -96 30C-94 96 -50 104 0 104C50 104 94 96 96 30C100 -40 58 -60 34 -92Z'), 'orange', .3), trail(along('M-34 -92L-52 -124H52L34 -92'), 'orange', 7), rule([-36, -92], [36, -92], 'white', 6));
const rainbow = inTurn(...['red', 'yellow', 'green', 'blue'].map((color, i) => trail(ellipse(0, 90, 170 - i * 24, 160 - i * 24, 180, 360), color, 14)));
const test = (words, x, y, yes) => together(during(0, .7, from(words, x + 60, y, 'white', 48)), during(.6, 1, yes ? (p) => check(x, y - 36, p, { size: 40 }) : together(rule([x, y - 34], [x + 34, y], 'red', 7), rule([x + 34, y - 34], [x, y], 'red', 7))));

lesson({
  boards: [
    { title: 'What is matter?', lines: [
      ['Matter is anything that has mass and takes up space. It must pass both tests.', during(.2, .5, from('1. Does it have mass?', 90, 180, 'yellow', 52)), during(.5, .8, from('2. Does it take up space?', 90, 255, 'yellow', 52))],
      ['Try a coconut.', during(.1, 1, at(1010, 230, 1, coconut))],
      ['Mass is how much matter an object has. Put the coconut on a scale, and you can measure it.', during(.1, .5, at(300, 470, 1, scale)), during(.5, .7, at(300, 400, 1, coconut)), during(.8, 1, label('mass', 300, 665, 'blue', 50))],
      ['It takes up space too. Nothing else can be in the same place at the same time.', during(.1, .5, at(800, 460, 1.1, crate)), during(.4, .7, at(800, 460, 1.1, coconut)), during(.6, 1, label('space', 800, 625, 'green', 50))],
      ['So a coconut is matter.', during(0, .7, label('matter!', 1080, 480, 'yellow', 56))],
    ] },
    { title: 'Two surprises', lines: [
      ['Now blow into a paper bag. It puffs out, because air takes up space.', during(0, .6, at(290, 260, 1, bag)), during(.7, 1, test('takes up space', 120, 510, true))],
      ['Air has a little mass too. So air is matter, even though you can\'t see it.', during(0, .4, test('has a little mass', 120, 440, true)), during(.5, .9, label('air: matter', 290, 625, 'yellow', 58))],
      ['A rainbow is the other way around. You can see it, but it is only light.', during(0, .6, at(900, 240, 1, rainbow))],
      ['Light has no mass, and it takes up no space.', during(0, .5, test('has no mass', 730, 440, false)), during(.5, 1, test('takes up no space', 730, 510, false))],
      ['So a rainbow is real, but it isn\'t matter.', during(0, .7, label('light: not matter', 890, 625, 'pink', 52))],
    ] },
  ],
  turn: [
    ['Pick one thing near you, and give it both tests.', during(0, .6, label('Pick one thing near you.', 640, 260, 'white', 58))],
    ['Does it have mass?', label('Does it have mass?', 640, 390, 'blue', 60)],
    1.5,
    ['Does it take up space?', label('Does it take up space?', 640, 510, 'green', 60)],
    1.5,
  ],
});
