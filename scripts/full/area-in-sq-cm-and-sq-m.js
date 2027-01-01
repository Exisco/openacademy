// One idea: the same rule gives sq. cm for small things and sq. m for big ones. Both shapes are 7 by 4, so only the size of the square changes.
// 7 by 4 is not in the lesson, its practice or its exam.
const square = (x, y, side, color) => shape([[x, y], [x + side, y], [x + side, y + side], [x, y + side]], color);
const grid = (x, y, side, color) => (p) => inTurn(...[0, 1, 2, 3].map((r) => together(...Array.from({ length: 7 }, (_, i) => square(x + i * side, y + r * side, side, color)))))(p);
const paper = inTurn(square(80, 150, 300, 'green'), together(...[100, 200].map((d) => together(rule([80, 150 + d], [380, 150 + d], 'green', 3), rule([80 + d, 150], [80 + d, 450], 'green', 3)))));

lesson({
  boards: [
    { title: 'Small squares: sq. cm', lines: [
      ['This square has sides one centimeter long.', during(.2, .9, square(90, 180, 70, 'yellow'))],
      ['It covers one square centimeter, about as big as a fingernail.', during(.1, .7, from('1 sq. cm', 190, 235, 'yellow', 60))],
      ['This card is seven centimeters long and four centimeters wide.', during(.1, .6, grid(660, 170, 70, 'blue')), during(.4, .7, label('7 cm', 905, 150, 'white', 46)), during(.7, 1, from('4 cm', 540, 325, 'white', 46))],
      ['That is seven squares in each row, and four rows.', during(.1, .9, from('7 × 4 = 28', 90, 420, 'white', 64))],
      ['Its area is twenty-eight square centimeters.', during(.1, .9, from('28 sq. cm', 90, 520, 'yellow', 72))],
    ] },
    { title: 'Big squares: sq. m', lines: [
      ['Now tape newspapers into a square with sides one meter long.', during(.1, .9, paper)],
      ['You can stand on it! It covers one square meter.', during(0, .4, at(230, 215, .9, someone('orange'))), during(.4, 1, label('1 sq. m', 230, 520, 'green', 60))],
      ['This floor is seven meters long and four meters wide.', during(.1, .6, grid(660, 170, 70, 'pink')), during(.4, .7, label('7 m', 905, 150, 'white', 46)), during(.7, 1, from('4 m', 565, 325, 'white', 46))],
      ['Its area is twenty-eight square meters.', during(.1, .9, label('28 sq. m', 905, 520, 'green', 72))],
      ['The number is the same, but the floor is much, much bigger!', during(.2, .9, label('Same number, bigger squares!', 600, 640, 'yellow', 56))],
    ] },
  ],
  turn: [
    ['Find one small thing and one big thing at home.', during(0, .8, label('Find one small thing, one big thing.', 640, 280, 'white', 54))],
    ['Which square would you use for each?', during(0, .8, label('sq. cm, or sq. m?', 640, 420, 'yellow', 68))],
    2,
  ],
});
