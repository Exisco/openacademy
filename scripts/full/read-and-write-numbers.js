// One idea: the tens come first, then the ones. 35, 62 and 94 are not in the lesson's practice or exam.
const X = 80, TENS = 890, ONES = 1060;
const ROWS = [150, 214, 278], LEFT = 390;                       // 35: three full rows, then five boxes
const ROWS2 = [130, 184, 238, 292, 346, 400], LEFT2 = 490;      // 62: six full rows, then two boxes
const digit = (number, x, y, color, size = 230) => label(number, x, y, color, size);
const ten = (i, total) => [during(0, .7, fillBoxes(10, X, ROWS[i], 'blue')), during(.2, .8, from(total, X + 10 * STEP + 16, ROWS[i] + 36, 'blue', 46))];
const one = (i) => [(p) => box1(X + i * STEP, LEFT, 'orange', 1, seg(p, 0, .4)), during(.2, .7, label(String(i + 1), X + i * STEP + BOX / 2, LEFT + 88, 'orange', 40))];
const [thirty, five] = parts([['thirty-', 'blue'], ['five', 'orange']], 975, 520, 72);
const [sixty, two] = parts([['sixty-', 'blue'], ['two', 'orange']], 975, 165, 84);
const [ninety, four] = parts([['ninety-', 'blue'], ['four', 'orange']], 640, 610, 84);

lesson({
  boards: [
    { title: 'Read the number', lines: [
      ["Let's read and write numbers."],
      ['How many boxes are there?', inTurn(...ROWS.map((y) => boxes(10, X, y)), boxes(5, X, LEFT))],
      ['Each full row has ten.', frame({ x: X, y: ROWS[0], w: 9 * STEP + BOX, h: BOX })],
      ['Count the tens with me.'],
      ['Ten.', ...ten(0, '10')],
      ['Twenty.', ...ten(1, '20')],
      ['Thirty.', ...ten(2, '30')],
      ['Three tens is thirty.', label('3 tens', TENS, 414, 'blue')],
      ['Now count the ones left over.'],
      ['One.', ...one(0)],
      ['Two.', ...one(1)],
      ['Three.', ...one(2)],
      ['Four.', ...one(3)],
      ['Five.', ...one(4)],
      ['Five ones is five.', label('5 ones', ONES, 414, 'orange')],
      ['Write three for the tens,', during(.1, .7, digit('3', TENS, 325, 'blue'))],
      ['then five for the ones.', during(.1, .7, digit('5', ONES, 325, 'orange'))],
      ['We read it as thirty-five.', during(.45, 1, inTurn(thirty, five))],
    ] },
    { title: 'Write the number', lines: [
      ["Now let's write a number."],
      ['Sixty-two.', during(0, .6, sixty), during(.6, 1, two)],
      ['Sixty is six tens.', inTurn(...ROWS2.map((y) => fillBoxes(10, X, y, 'blue'))), during(.5, 1, label('6 tens', TENS, 484, 'blue'))],
      ['So write six first.', during(.3, .8, digit('6', TENS, 395, 'blue'))],
      ['Two is two ones.', during(0, .5, fillBoxes(2, X, LEFT2, 'orange')), during(.5, 1, label('2 ones', ONES, 484, 'orange'))],
      ['Write two next to it.', during(.1, .7, digit('2', ONES, 395, 'orange'))],
      ['Sixty-two!', rule([TENS - 70, 520], [ONES + 70, 520], 'yellow')],
    ] },
  ],
  turn: [
    ['How do you read this number?', during(.2, .8, inTurn(digit('9', 570, 350, 'blue', 280), digit('4', 720, 350, 'orange', 280)))],
    ['Say the tens first,', during(0, .5, rule([505, 452], [635, 452], 'blue')), during(.3, 1, label('tens', 570, 504, 'blue'))],
    ['then the ones.', during(0, .5, rule([655, 452], [785, 452], 'orange')), during(.3, 1, label('ones', 720, 504, 'orange'))],
    3,
    ['Ninety-four. Great job!', during(0, .5, inTurn(ninety, four))],
  ],
});
