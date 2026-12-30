// One idea: start at the 0 on your line, and count up in that same row. The same angle is measured from the right, and then drawn from the left.
// 160° is not an angle to measure or draw in the lesson, its practice or its exam.
const X = 410, Y = 570, R = 320;
C.board = '#111';   // a number stays clear where a line runs behind it
/** A place around the center mark. The turn is in degrees, from the right and against the clock. */
const spot = (far, turn) => [X + far * Math.cos(turn * Math.PI / 180), Y - far * Math.sin(turn * Math.PI / 180)];
const arc = (far, a, b, color, width) => trail(ellipse(X, Y, far, far, -a, -b), color, width);
const numbers = (far, color, value) => together(...Array.from({ length: 10 }, (_, i) => i * 20).map((turn) => { const [x, y] = spot(far, turn); const words = label(String(value(turn)), x, y + (turn % 180 ? 13 : 42), color, 36); return (p) => { if (p > 0 && turn % 180) tint(ellipse(x, y, 29, 22), 'board', 1); words(p); }; }));
const protractor = together(
  during(0, .4, arc(R, 0, 180, 'white', 5)), during(.2, .5, rule([X - R, Y], [X + R, Y], 'white', 4)),
  during(.3, .7, together(...Array.from({ length: 19 }, (_, i) => rule(spot(R, i * 10), spot(R - (i % 2 ? 12 : 22), i * 10), 'white', 4)))),
  during(.5, 1, together(numbers(262, 'pink', (turn) => 180 - turn), numbers(182, 'green', (turn) => turn))),
);
const side = (turn) => rule([X, Y], spot(R + 34, turn), 'yellow', 9);
/** The same line, with a gap at each number. */
const sideOver = (turn) => inTurn(...[[0, 150], [213, 231], [293, R + 34]].map(([a, b]) => rule(spot(a, turn), spot(b, turn), 'yellow', 9)));
const dot = ([x, y], color) => blob(ellipse(x, y, 9, 9), color, 1);
const circled = (far, turn, color) => { const [x, y] = spot(far, turn); return trail(ellipse(x, y + 29, 26, 26), color, 5); };

lesson({
  boards: [
    { title: 'Measure an angle', lines: [
      ['How wide does this angle open?', during(0, .5, side(0)), during(.5, 1, side(160))],
      ['A protractor can tell us, in degrees.', protractor],
      ['Put the center mark where the two lines meet.', during(.1, .5, dot([X, Y], 'red')), during(.4, .9, from('1. center mark', 800, 190, 'white', 46))],
      ['Put the zero line along one line.', during(.1, .8, from('2. zero line', 800, 270, 'white', 46))],
      ['Now find the zero on that line. It is in the green row.', during(.1, .5, circled(182, 0, 'yellow')), during(.4, .9, from('3. start at 0', 800, 350, 'green', 46))],
      ['Count up in the green row, to the other line.', during(0, .9, arc(222, 0, 160, 'yellow', 7)), during(.2, .8, from('4. count up', 800, 430, 'green', 46))],
      ['One hundred sixty degrees!', during(0, .7, from('160°', 890, 640, 'yellow', 100))],
    ] },
    { title: 'Draw an angle of 160°', lines: [
      ['Now draw the same angle. Start with one straight line.', during(.4, 1, side(180))],
      ['Put the protractor on it.', protractor, during(.7, 1, dot([X, Y], 'red'))],
      ['This time, the zero on our line is in the pink row.', during(.2, .6, circled(262, 180, 'yellow')), during(.5, 1, from('start at 0', 800, 190, 'pink', 46))],
      ['So count up in the pink row. Stop at one hundred sixty, and make a dot.', during(0, .7, arc(222, 180, 20, 'yellow', 7)), during(.7, .9, dot(spot(R + 28, 20), 'orange')), during(.5, .9, from('count to 160', 800, 270, 'pink', 46))],
      ['Join the point and the dot with a ruler.', during(0, .7, sideOver(20)), during(.3, .9, from('join them', 800, 350, 'yellow', 46))],
      ['It is wider than a square corner, so 160 fits!', during(.1, .8, from('It fits!', 890, 540, 'white', 60))],
    ] },
  ],
  turn: [
    ['Draw any angle you like.', during(0, .7, label('Draw any angle.', 640, 260, 'white', 58))],
    ['Guess how wide it opens.', during(0, .7, label('Guess how wide it opens.', 640, 380, 'green', 58))],
    ['Then measure it. How close was your guess?', during(0, .6, label('Then measure it!', 640, 500, 'yellow', 62))],
    1,
  ],
});
