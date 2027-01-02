// One idea: halves and quarters are parts of the same size. Mira's pancake is new; the lesson has Nanay's bibingka.
// The number of straight sides of a quarter circle is only asked, never told: the child finds it on paper.
const disk = (x, y, r, color) => blob(ellipse(x, y, r, r), color, .35);
/** A part of a circle, from its middle. 0 degrees is at the right and 90 at the bottom. */
const slice = (x, y, r, a, b, color) => blob([[x, y], ...ellipse(x, y, r, r, a, b), [x, y]], color, .35);
const halfRound = (r, color) => blob([...ellipse(0, 0, r, r, 180, 360), [-r, 0]], color, .35);

lesson({
  boards: [
    { title: 'One round pancake', lines: [
      ['Mira makes one big, round pancake. It is a circle.', during(0, .7, disk(210, 320, 130, 'yellow')), during(.6, 1, label('circle', 210, 530, 'yellow', 54))],
      ['Two children want to share it. Cut it through the middle.', during(0, .4, disk(610, 320, 130, 'yellow')), during(.5, 1, rule([610, 170], [610, 470], 'white', 9))],
      ['Now there are two parts of the same size. Each part is a half circle.', during(.3, 1, label('half circles', 610, 530, 'blue', 54))],
      ['Four children? Cut each half into two parts of the same size.', during(0, .7, inTurn(slice(1002, 312, 130, 180, 270, 'pink'), slice(1018, 312, 130, 270, 360, 'green'), slice(1018, 328, 130, 0, 90, 'blue'), slice(1002, 328, 130, 90, 180, 'orange')))],
      ['Each part is a quarter circle.', during(0, .8, label('quarter circles', 1010, 530, 'pink', 54))],
    ] },
    { title: 'Is it fair?', lines: [
      ['Feel the edge of a half circle. Here it is straight, and here it is curved.', during(0, .25, at(270, 330, 1, halfRound(150, 'blue'))), during(.35, .6, rule([120, 330], [420, 330], 'yellow', 12)), during(.4, .65, label('straight', 270, 390, 'yellow', 48)), during(.7, 1, together(trail(ellipse(270, 330, 150, 150, 180, 360), 'pink', 12), label('curved', 270, 165, 'pink', 48)))],
      ['Look at this cut. One part is big, and one part is small.', during(0, .4, disk(870, 320, 150, 'orange')), during(.4, .6, rule([965, 204], [965, 436], 'white', 9)), during(.6, 1, together(label('big', 830, 335, 'white', 54), label('small', 1100, 335, 'white', 54)))],
      ['That is not fair, so these are not halves.', during(.2, .8, label('not halves', 870, 540, 'red', 58))],
      ['All the parts must be the same size.', during(.2, .9, label('same size', 400, 640, 'green', 64))],
    ] },
  ],
  turn: [
    ['Draw around a cup, and cut out the circle with a grown-up.', during(0, .7, label('Cut out a paper circle.', 640, 280, 'white', 58))],
    ['Fold it and cut it to make four quarter circles.', during(0, .7, label('Make 4 quarter circles.', 640, 400, 'green', 58))],
    ['Touch one. How many sides are straight?', during(0, .8, label('How many sides are straight?', 640, 520, 'yellow', 58))],
    1.5,
  ],
});
