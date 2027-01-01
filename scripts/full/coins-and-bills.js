// One idea: the number tells how much it is, and the peso sign goes before it.
// Nothing is asked about one coin or bill, because the practice and the exam do that.
const round = (x, y, r) => together(during(0, .8, blob(ellipse(x, y, r, r), 'yellow', .3)), during(.3, 1, trail(ellipse(x, y, r * .82, r * .82), 'yellow', 4)));
const flat = (x, y, color) => together(during(0, .8, shape([[x - 145, y - 72], [x + 145, y - 72], [x + 145, y + 72], [x - 145, y + 72]], color)), during(.4, 1, trail(ellipse(x, y, 60, 60), color, 5)));
const COINS = [['1', 'one peso', 145], ['5', 'five pesos', 400], ['10', 'ten pesos', 655], ['20', 'twenty pesos', 915]];
const BILLS = [['20', 'twenty pesos', 195, 'orange'], ['50', 'fifty pesos', 525, 'red'], ['100', 'one hundred pesos', 880, 'purple']];
const named = ([number, words, x], y, size, below) => together(label(number, x, y + size * .35, 'white', size), label(words, x, y + below, 'white', 40));

/** The peso sign, drawn by hand: a P that starts at x and stands on y, and its two lines. */
const letterP = (x, y, high, color = 'green', width = 14) => inTurn(rule([x, y - high], [x, y], color, width), trail([[x, y - high], ...ellipse(x + high * .3, y - high * .73, high * .27, high * .27, -90, 90), [x, y - high * .46]], color, width));
const twoLines = (x, y, high, color = 'yellow', width = 9) => inTurn(...[.82, .64].map((up) => rule([x - high * .18, y - high * up], [x + high * .74, y - high * up], color, width)));

lesson({
  boards: [
    { title: 'Our coins and bills', lines: [
      ['Look! Lola has coins.', during(0, .9, together(...COINS.map(([, , x]) => round(x, 200, 78)))), during(.4, 1, label('coins', 1130, 215, 'yellow', 58))],
      ['One peso. Five pesos.', inTurn(...COINS.slice(0, 2).map((c) => named(c, 200, 76, 130)))],
      ['Ten pesos. Twenty pesos.', inTurn(...COINS.slice(2).map((c) => named(c, 200, 76, 130)))],
      ['Lola has bills too.', during(0, .9, together(...BILLS.map(([, , x, color]) => flat(x, 470, color)))), during(.4, 1, label('bills', 1130, 485, 'green', 58))],
      ['Twenty pesos. Fifty pesos.', inTurn(...BILLS.slice(0, 2).map((b) => named(b, 470, 66, 122)))],
      ['One hundred pesos!', named(BILLS[2], 470, 62, 122)],
      ['Coins are hard. Bills are flat, like paper.'],
      ['How much? Look for the number!', during(.4, .9, together(...COINS.map(([, , x]) => rule([x - 36, 238], [x + 36, 238], 'green', 7)), ...BILLS.map(([, , x]) => rule([x - 38, 505], [x + 38, 505], 'green', 7))))],
    ] },
    { title: 'Write it', lines: [
      ['Lola buys a banana.', during(.1, .9, at(1040, 250, 1.3, blob(along('M-96 -30C-60 60 40 74 104 -8C112 -20 100 -34 88 -24C40 14 -30 10 -70 -48C-84 -58 -100 -46 -96 -30Z'), 'yellow', .4)))],
      ['It is five pesos.', during(0, .7, label('five pesos', 1040, 430, 'white', 54))],
      ['First, write a big P.', letterP(330, 480, 270)],
      ['Then draw two lines.', twoLines(330, 480, 270)],
      ['This is the peso sign!', during(0, .7, label('peso sign', 390, 590, 'yellow', 54))],
      ['Next, write the number.', during(.1, .8, label('5', 690, 480, 'white', 330))],
      ['Five pesos!'],
      ['The peso sign goes first.', during(0, .8, trail(ellipse(400, 350, 160, 165), 'pink', 6))],
    ] },
  ],
  turn: [
    ['Ask a grown-up for a peso coin.', during(0, .7, round(640, 300, 105)), during(.6, 1, label('?', 640, 338, 'white', 105))],
    ['Can you find the number?', during(0, .8, label('Can you find the number?', 640, 510, 'white', 56))],
    2,
    ['Say how much it is!', label('How much is it?', 600, 620, 'green', 58)],
  ],
});
