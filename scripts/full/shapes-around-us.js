// One idea: count the sides to name a shape.
const TRIANGLE = [[230, 150], [370, 400], [90, 400]];
const SQUARE = [[515, 150], [765, 150], [765, 400], [515, 400]];
const RECTANGLE = [[890, 195], [1210, 195], [1210, 355], [890, 355]];
const TRIANGLE2 = [[330, 170], [470, 420], [190, 420]], SQUARE2 = [[785, 210], [1005, 210], [1005, 430], [785, 430]];
const [top, right, bottom, left] = RECTANGLE.map((a, i) => [a, RECTANGLE[(i + 1) % 4]]);

lesson({
  boards: [
    { title: 'Shapes around us', lines: [
      ['Shapes are all around us.'],
      ['This is a triangle.', during(0, .75, shape(TRIANGLE, 'orange')), during(.6, 1, label('triangle', 230, 515, 'orange', 52))],
      ['Count the sides with me.'],
      ['One.', countSide(TRIANGLE, 0)],
      ['Two.', countSide(TRIANGLE, 1)],
      ['Three.', countSide(TRIANGLE, 2)],
      ['A triangle has three sides.', during(.3, 1, label('3 sides', 230, 582, 'white', 46))],
      ['This is a square.', during(0, .75, shape(SQUARE, 'blue')), during(.6, 1, label('square', 640, 515, 'blue', 52))],
      ['One.', countSide(SQUARE, 0)],
      ['Two.', countSide(SQUARE, 1)],
      ['Three.', countSide(SQUARE, 2)],
      ['Four.', countSide(SQUARE, 3)],
      ['It has four sides,', label('4 sides', 640, 582, 'white', 46)],
      ['and they are all the same length.', during(.3, 1, label('all the same', 640, 640, 'white', 40))],
      ['This is a rectangle.', during(0, .75, shape(RECTANGLE, 'pink')), during(.6, 1, label('rectangle', 1050, 515, 'pink', 52))],
      ['It has four sides too.', during(.3, 1, label('4 sides', 1050, 582, 'white', 46))],
      ['Two sides are long,', during(0, .8, inTurn(rule(...top, 'yellow'), rule(...bottom, 'yellow'))), during(.5, 1, label('long', 1050, 172, 'yellow', 40))],
      ['and two sides are short.', during(0, .8, inTurn(rule(...left, 'green'), rule(...right, 'green'))), during(.5, 1, label('short', 960, 290, 'green', 40))],
    ] },
    { title: 'Shapes can turn', lines: [
      ['Now watch. The triangle turns!', during(.5, 1, turning(TRIANGLE2, 140, 'orange'))],
      ['It still has three sides.', during(.3, 1, label('3 sides', 330, 565, 'white', 46))],
      ['It is still a triangle.', label('still a triangle', 330, 635, 'orange', 46)],
      ['The square can turn too.', during(.3, 1, turning(SQUARE2, 45, 'blue'))],
      ['It is still a square.', during(0, .4, label('4 sides', 895, 565, 'white', 46)), during(.4, 1, label('still a square', 895, 635, 'blue', 46))],
    ] },
  ],
  turn: [
    ['Look around your home.', label('What shapes can you see?', 640, 240, 'white', 50)],
    ['Can you find a triangle,', shape([[300, 330], [400, 510], [200, 510]], 'orange')],
    ['a square,', shape([[550, 330], [730, 330], [730, 510], [550, 510]], 'blue')],
    ['and a rectangle?', shape([[850, 355], [1090, 355], [1090, 485], [850, 485]], 'pink')],
  ],
});
// Trial
