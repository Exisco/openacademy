// One idea: put both times on the same clock, and then jump to the next full hour first.
// Ana's art class, from 15:25 to 17:15, is new. Neither the question nor 1 hour and 50 minutes is in the lesson, its practice or its exam.
const X = (minute) => 120 + minute * 9, Y = 400;   // minutes after 15:25
const tick = (minute, words) => together(rule([X(minute), Y - 18], [X(minute), Y + 18], 'white', 6), label(words, X(minute), Y + 75, 'white', 42));
const jump = (a, b, words, color) => together(during(0, .6, trail(ellipse((X(a) + X(b)) / 2, Y - 24, (X(b) - X(a)) / 2, 90, 180, 360), color, 8)), during(.4, 1, label(words, (X(a) + X(b)) / 2, Y - 140, color, 48)));
const clock = inTurn(trail(ellipse(0, 0, 70, 70), 'yellow', 8), rule([0, 0], [36, 8], 'white', 9), rule([0, 0], [27, 47], 'white', 7));

lesson({
  boards: [
    { title: 'How long is the art class?', lines: [
      ["By Ana's watch, her art class starts at three twenty-five p.m.", during(0, .4, at(150, 230, 1, clock)), during(.3, .9, from('starts: 3:25 p.m.', 270, 250, 'yellow', 64))],
      ['The notice on the door says that it ends at seventeen fifteen.', during(.1, .4, together(trail([[90, 335], [210, 335], [210, 455], [90, 455], [90, 335]], 'blue', 7), ...[365, 395, 425].map((y) => rule([110, y], [y > 400 ? 160 : 190, y], 'white', 5)))), during(.4, .9, from('ends: 17:15', 270, 418, 'blue', 64))],
      ['These times are on different clocks, so first put them on the same one.', during(.2, .9, from('1. Use the same clock.', 80, 550, 'white', 54))],
      ['Three plus twelve is fifteen, so the class starts at fifteen twenty-five.', during(0, .5, from('3 + 12 = 15', 80, 640, 'white', 54)), during(.5, 1, from('3:25 p.m. is 15:25', 560, 640, 'yellow', 54))],
    ] },
    { title: '2. Jump along a time line', lines: [
      ['Jump to the next full hour first, because full hours are easy to count.', during(0, .2, rule([X(0) - 40, Y], [X(110) + 40, Y], 'white', 6)), during(.2, .5, together(tick(0, '15:25'), tick(35, '16:00'))), during(.4, 1, jump(0, 35, '35 min', 'pink'))],
      ['From sixteen o\'clock to seventeen o\'clock is one hour.', during(.1, .4, tick(95, '17:00')), during(.3, 1, jump(35, 95, '1 hour', 'green'))],
      ['Fifteen more minutes take us to the end.', during(.1, .4, tick(110, '17:15')), during(.3, 1, jump(95, 110, '15 min', 'orange'))],
      ['Thirty-five and fifteen make fifty, so the class lasts one hour and fifty minutes.', during(.4, 1, label('1 hour and 50 minutes', 600, 575, 'yellow', 64))],
      ["Don't subtract times like ordinary numbers, because an hour has sixty minutes, not one hundred.", during(.4, 1, label('1 hour = 60 minutes', 600, 665, 'white', 52))],
    ] },
  ],
  turn: [
    ['Choose something that you will do later today.', during(0, .7, label('Choose something you will do today.', 640, 280, 'white', 54))],
    ['Write when it starts, and when you think it will end.', during(0, .7, label('Write the start and the end.', 640, 400, 'green', 56))],
    ['How long will it take? Draw the jumps.', during(0, .8, label('How long? Draw the jumps.', 640, 520, 'yellow', 58))],
    1,
  ],
});
