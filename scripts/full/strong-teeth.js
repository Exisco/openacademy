// The lesson's own Lito and Lola. One idea: brush before a tooth hurts, because germs and sweet food can make a hole.
// How often, how much toothpaste, spitting it out and the dentist are left for the lesson, because the practice and the exam ask about them.
const TOOTH = 'M-70 -60C-70 -110 -20 -100 0 -88C20 -100 70 -110 70 -60C74 -10 52 20 46 80C40 110 20 100 14 60C10 36 -10 36 -14 60C-20 100 -40 110 -46 80C-52 20 -74 -10 -70 -60';
const tooth = blob(along(TOOTH), 'white', .25);
const shine = (x, y) => together(rule([x - 24, y], [x + 24, y], 'yellow', 6), rule([x, y - 24], [x, y + 24], 'yellow', 6));
const brush = inTurn(blob(along('M-40 0H190Q206 0 206 13Q206 26 190 26H-40Z'), 'blue', .6), together(...[0, 1, 2, 3, 4].map((i) => rule([-32 + i * 17, 0], [-32 + i * 17, -38], 'green', 9))));
const germ = (x, y) => together(blob(ellipse(x, y, 24, 20), 'green', .6), ...[-8, 8].map((d) => trail(ellipse(x + d, y - 4, 2, 3), 'white', 5)), ...[[-30, -16], [30, -16], [-30, 14], [30, 14]].map(([a, b]) => rule([x + a * .75, y + b * .75], [x + a * 1.3, y + b * 1.3], 'green', 5)));

lesson({
  boards: [
    { title: 'Crunch!', lines: [
      ['This is Lito. He takes a big bite.', during(0, .6, at(230, 290, 1.25, someone('green', { hands: [[-62, 112], [40, 38]] }))), during(.5, 1, blob(ellipse(300, 325, 30, 24), 'white', .6))],
      ['Crunch! His teeth are strong.', during(0, .3, label('Crunch!', 440, 230, 'yellow', 56)), during(.2, .7, at(640, 380, 1.1, tooth)), during(.7, 1, shine(745, 290))],
      ['Lola says, we brush before they hurt.', during(0, .5, at(1030, 290, 1.25, someone('purple', { hair: 'gray' }))), during(.4, 1, label('We brush before they hurt.', 610, 645, 'yellow', 58))],
    ] },
    { title: 'Look at a tooth', lines: [
      ['Look! This is one big tooth.', at(400, 390, 2.2, tooth)],
      ['Sweet food stays on it.', during(0, .7, together(...[[300, 215, 28], [365, 190, 22], [470, 200, 30]].map(([x, y, r]) => blob(ellipse(x, y, r, 17), 'orange', .9)))), during(.3, .9, from('sweet food', 650, 220, 'orange', 58))],
      ['Tiny germs like sweet food.', during(0, .7, inTurn(germ(310, 285), germ(390, 265), germ(490, 275))), during(.3, .9, from('tiny germs', 650, 340, 'green', 58))],
      ['They can make a hole!', during(0, .6, blob(ellipse(410, 350, 34, 28), 'red', .8)), during(.3, .9, from('a hole', 650, 460, 'red', 58))],
      ['A hole can hurt.', during(.1, .8, label('A hole can hurt.', 840, 570, 'white', 54))],
    ] },
    { title: 'Brush it away!', lines: [
      ['So we brush the food away.', during(0, .4, at(330, 400, 2, tooth)), during(.4, 1, at(330, 190, 1.1, brush, { turn: 180 }))],
      ['Brush the front.', during(0, .7, from('front', 760, 260, 'green', 76))],
      ['Brush the back.', during(0, .7, from('back', 760, 370, 'orange', 76))],
      ['Brush the top. Go slowly!', during(0, .5, from('top', 760, 480, 'pink', 76)), during(.5, 1, together(shine(500, 300), shine(165, 500)))],
    ] },
  ],
  turn: [
    ['Get your own toothbrush.', during(0, .7, at(530, 250, 1.4, brush))],
    ['Ask a grown-up to help you.', during(0, .8, label('Ask a grown-up to help.', 640, 400, 'green', 58))],
    ['Then show your big, strong smile!', during(0, .8, label('Show your strong smile!', 640, 530, 'yellow', 62))],
    1,
  ],
});
