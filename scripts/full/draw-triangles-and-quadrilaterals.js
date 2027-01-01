// One idea: both shapes start with a line and a right angle. One more line closes the triangle, and the other shape needs a right angle at each end.
// No shape in the lesson, its practice or its exam is 9 cm by 6 cm. One centimeter is 55 wide here.
const L = 120, R = 615, LOW = 590, TOP = 260;
const sheet = (x, way) => (p) => { const c = [[x, LOW], [x, LOW - 345], [x + way * 190, LOW - 345], [x + way * 190, LOW]]; tint(c, 'white', .16 * p); trail([...c, c[0]], 'white', 3)(p); };
const corner = (x, way) => trail([[x, LOW - 36], [x + way * 36, LOW - 36], [x + way * 36, LOW]], 'pink', 6);
const dots = (list) => inTurn(...list.map(([x, y]) => blob(ellipse(x, y, 11, 11), 'red', 1)));
const step = (words, i, color) => from(words, 720, 220 + i * 88, color, 46);
const base = rule([L, LOW], [R, LOW], 'yellow', 9), left = rule([L, LOW], [L, TOP], 'blue', 9), right = rule([R, LOW], [R, TOP], 'blue', 9);

lesson({
  boards: [
    { title: 'Draw a triangle', lines: [
      ['Use a ruler. Draw a straight line, nine centimeters long.', during(.2, .8, base), during(.5, .9, label('9 cm', 367, 650, 'yellow', 46)), during(.4, .9, step('1. Draw 9 cm.', 0, 'yellow'))],
      ['Put the corner of a sheet of paper at one end.', during(0, .5, sheet(L, 1)), during(.5, .8, corner(L, 1)), during(.3, .9, step('2. Make a right angle.', 1, 'pink'))],
      ['Draw up along its edge, for six centimeters.', during(.1, .8, left), during(.5, .9, label('6 cm', 178, 470, 'blue', 46)), during(.3, .9, step('3. Draw 6 cm.', 2, 'blue'))],
      ['Join the two open ends. Now the shape is closed!', during(0, .5, rule([L, TOP], [R, LOW], 'green', 9)), during(.3, .8, step('4. Join the ends.', 3, 'green'))],
      ['Three straight sides, and three corners. A triangle!', during(0, .6, dots([[L, LOW], [L, TOP], [R, LOW]])), during(.4, .9, from('3 sides, 3 corners', 720, 595, 'white', 52))],
    ] },
    { title: 'Draw a four-sided shape', lines: [
      ['Start the same way, with nine centimeters.', during(.1, .8, base), during(.5, .9, label('9 cm', 367, 650, 'yellow', 46))],
      ['But this time, make a right angle at each end.', during(.1, .6, together(sheet(L, 1), sheet(R, -1))), during(.5, .9, together(corner(L, 1), corner(R, -1))), during(.3, .9, step('2 right angles', 0, 'pink'))],
      ['Draw up six centimeters on both sides.', during(.1, .8, inTurn(left, right)), during(.4, .9, step('6 cm on both sides', 1, 'blue'))],
      ['Join the ends. Is the top nine centimeters too? Check it!', during(0, .5, rule([L, TOP], [R, TOP], 'green', 9)), during(.3, .9, step('Top: 9 cm too?', 2, 'green'))],
      ['A closed shape with four straight sides is a quadrilateral.', during(0, .5, dots([[L, LOW], [L, TOP], [R, TOP], [R, LOW]])), during(.1, .5, from('4 straight sides:', 720, 490, 'white', 50)), during(.5, 1, from('quadrilateral', 720, 560, 'yellow', 58))],
    ] },
  ],
  turn: [
    ['Get a ruler and a sheet of paper.', during(0, .7, label('Get a ruler and a sheet of paper.', 640, 280, 'white', 56))],
    ['Draw both shapes. You choose how long!', during(0, .7, label('Draw both. You choose how long!', 640, 400, 'green', 56))],
    ['Touch each corner as you count.', during(0, .8, label('Touch each corner and count.', 640, 520, 'yellow', 58))],
    1,
  ],
});
