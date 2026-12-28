// One idea: one fishpond can help many people, and the sea too, when it is run with care.
// No family is named and nothing is counted, because the practice and the exam do that.
const fish = (color) => together(blob(along('M-62 0C-36 -46 36 -44 66 0C36 44 -36 46 -62 0'), color), blob(along('M-60 0L-104 -34C-94 -12 -94 12 -104 34L-60 0'), color), trail(ellipse(38, -9, 3, 3), 'white', 6));
const pond = inTurn(
  trail(along('M-190 0L-160 0L-120 150L120 150L160 0L190 0'), 'orange', 9),
  trail(along('M-150 36q25 -16 50 0t50 0t50 0t50 0t50 0t50 0'), 'blue', 6),
  together(at(-40, 78, .55, fish('green')), at(66, 114, .55, fish('green'))),
);
const plate = inTurn(trail(ellipse(0, 0, 105, 62), 'white', 6), at(12, 0, .72, fish('orange')));
const coins = inTurn(...[[-46, 40], [-46, 18], [-46, -4], [46, 40], [46, 18]].map(([x, y]) => blob(ellipse(x, y, 40, 14), 'yellow', .6)));
const workers = together(at(-50, -44, .55, someone('blue')), at(50, -44, .55, someone('pink', { hair: 'long' })));
const basket = inTurn(together(at(-24, -28, .5, fish('green'), { turn: -20 }), at(40, -26, .5, fish('green'), { turn: 14 })), shape([[-90, -6], [90, -6], [62, 62], [-62, 62]], 'orange'), together(...[16, 38].map((y) => rule([-76 + y * .2, y], [76 - y * .2, y], 'orange', 4))));
const mangrove = inTurn(
  together(...['M0 0C-8 40 -60 50 -74 110', 'M0 0C-4 50 -26 60 -30 110', 'M0 0C4 50 26 60 30 110', 'M0 0C8 40 60 50 74 110'].map((d) => trail(along(d), 'orange', 8))),
  rule([0, 0], [0, -40], 'orange', 14),
  blob(along('M-10 -36C-90 -30 -96 -92 -50 -104C-40 -150 40 -150 50 -104C96 -92 90 -30 10 -36Z'), 'green', .5),
);
const wave = (y, x = 100) => trail(along(`M${x} ${y}q35 -22 70 0t70 0t70 0t70 0t70 0t70 0`), 'blue', 6);

lesson({
  boards: [
    { title: 'Why people raise fish', lines: [
      ['Some people raise fish in a pond.', during(0, .9, at(620, 330, 1, pond))],
      ['It gives food. Fish has protein, which helps the body grow.', during(0, .5, at(225, 230, 1, plate)), during(.2, .5, label('food', 225, 350, 'orange', 52))],
      ['They can sell the rest, and earn an income.', during(0, .6, at(1010, 225, 1, coins)), during(.5, 1, label('income', 1010, 350, 'yellow', 52))],
      ['Neighbors can find work, feeding and harvesting.', during(0, .6, at(225, 450, 1, workers)), during(.3, .7, label('work', 225, 570, 'pink', 52))],
      ['And when storms keep boats at home, there can still be fish to sell.', during(0, .5, at(1010, 450, 1, basket)), during(.4, .8, label('steady supply', 1000, 570, 'green', 50))],
      ['One pond can help many people!', during(0, .8, label('One pond, many helped', 580, 665, 'white', 50))],
    ] },
    { title: 'Raise them with care', lines: [
      ['When people buy raised fish, they may catch fewer wild fish.', during(0, .4, together(wave(200), wave(330))), during(.3, .7, at(330, 265, .8, fish('blue'))), during(.5, 1, label('fewer wild fish caught', 310, 430, 'blue', 46))],
      ['But raise them with care.'],
      ['Keep the water clean, and give the fish room.', during(0, .5, from('clean water', 120, 540, 'white', 50)), during(.5, 1, from('room for the fish', 120, 620, 'white', 50))],
      ['And leave the mangroves standing, because young fish live there.', during(0, .6, at(900, 300, 1.25, mangrove)), during(.4, .7, wave(450, 690)), during(.4, .8, at(830, 485, .3, fish('blue'))), during(.4, .8, at(960, 490, .3, fish('blue'))), during(.6, 1, label('keep the mangroves', 900, 560, 'green', 50))],
    ] },
  ],
  turn: [
    ['Does someone near you raise fish, or sell them?', during(0, .7, label('Who raises or sells fish near you?', 640, 250, 'white', 54))],
    2,
    ['How does it help them?', label('How does it help them?', 640, 390, 'yellow', 58)],
    2,
    ['Tell someone at home!', label('Tell someone at home!', 610, 530, 'green', 58)],
  ],
});
