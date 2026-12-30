// One idea: the sides and the corners give a four-sided shape its name. The sticks lean, as in the lesson's "Do it".
const leaning = (x, y, w, h, degrees) => { const a = degrees * Math.PI / 180; return [[x, y], [x + w, y], [x + w + h * Math.sin(a), y - h * Math.cos(a)], [x + h * Math.sin(a), y - h * Math.cos(a)]]; };
/** Upright sticks that lean over while you watch. */
const lean = (x, y, w, h, color) => (p) => { if (p > 0) shape(leaning(x, y, w, h, 32 * p * p * (3 - 2 * p)), color)(1); };
const next = (y) => (p) => arrow([350, y], [480, y], p, { color: C.white, width: 7 });
const KITE = [[260, 170], [355, 262], [260, 480], [165, 262]];
const kite = inTurn(...KITE.map((a, i) => rule(a, KITE[(i + 1) % 4], i % 3 ? 'blue' : 'orange', 10)));
const TRAPEZOID = [[640, 440], [1080, 440], [980, 220], [760, 220]];

lesson({
  boards: [
    { title: 'Shapes with four sides', lines: [
      ['Take four sticks of the same length.', during(.1, .9, shape(leaning(110, 320, 160, 160, 0), 'yellow'))],
      ['Make square corners, or right angles. It is a square!', during(.3, .9, label('square', 190, 378, 'yellow', 50))],
      ['Now lean it over.', during(0, .3, next(240)), during(.2, 1, lean(540, 320, 160, 160, 'pink'))],
      ['The sides are still equal, but the corners changed. It is a rhombus.', during(0, .4, from('4 equal sides', 870, 230, 'white', 48)), during(.7, 1, label('rhombus', 660, 378, 'pink', 50))],
      ['Now take two long sticks and two short ones.', during(.2, 1, shape(leaning(80, 595, 230, 130, 0), 'green'))],
      ['Put equal sticks across, with square corners. It is a rectangle.', during(0, .5, together(from('equal sides', 870, 500, 'white', 48), from('across', 870, 560, 'white', 48))), during(.6, 1, label('rectangle', 195, 653, 'green', 50))],
      ['Lean it over, and you have a parallelogram!', during(0, .2, next(530)), during(.1, .6, lean(530, 595, 230, 130, 'blue')), during(.5, 1, label('parallelogram', 680, 653, 'blue', 50))],
    ] },
    { title: 'Two more', lines: [
      ['Take the same sticks, but let the equal ones touch.', during(.1, .9, kite)],
      ['It is a kite!', during(0, .8, label('kite', 260, 560, 'orange', 56))],
      ['This last shape has just one pair of parallel sides.', during(0, .7, shape(TRAPEZOID, 'green')), during(.7, 1, together(rule([610, 440], [1110, 440], 'yellow', 11), rule([730, 220], [1010, 220], 'yellow', 11)))],
      ['Parallel sides always stay the same distance apart.', ...[800, 940].map((x) => during(.2, .8, (p) => arrow([x, 330], [x, 238], p, { color: C.white, width: 5 }))), ...[800, 940].map((x) => during(.2, .8, (p) => arrow([x, 330], [x, 422], p, { color: C.white, width: 5 })))],
      ['It is a trapezoid.', during(0, .8, label('trapezoid', 860, 520, 'green', 56))],
      ['So look at the sides first, and then check the corners!', during(.1, .8, label('Sides first, then corners!', 600, 655, 'yellow', 58))],
    ] },
  ],
  turn: [
    ['Look around for something with four sides.', during(0, .8, label('Find something with four sides.', 640, 260, 'white', 56))],
    ['Are its sides equal?', label('Are its sides equal?', 640, 370, 'orange', 56)],
    ['Are its corners square?', label('Are its corners square?', 640, 480, 'pink', 56)],
    1,
    ['What is its name?', label('What is its name?', 610, 590, 'yellow', 60)],
    1,
  ],
});
