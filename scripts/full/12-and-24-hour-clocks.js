// One idea: one clock counts the day in two halves, and the other counts it once, straight through.
// 3:00 p.m. and 15:00 are not times in the lesson, its practice or its exam.
const X = (hour) => 100 + hour * 45;
const ticks = (y, a, b, color) => inTurn(...Array.from({ length: b - a + 1 }, (_, i) => rule([X(a + i), y - 14], [X(a + i), y + 14], color, 5)));
const span = (y, a, b, color) => together(during(0, .5, rule([X(a), y], [X(b), y], color, 9)), during(.3, 1, ticks(y, a, b, color)));
const count = (list, y, color) => inTurn(...list.map(([hour, words]) => label(words, X(hour) + 22, y, color, 38)));
const sun = together(blob(ellipse(0, 0, 26, 26), 'yellow', .6), ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return rule([36 * Math.cos(a), 36 * Math.sin(a)], [50 * Math.cos(a), 50 * Math.sin(a)], 'yellow', 5); }));
const moon = blob(along('M10 -36C-44 -34 -44 34 10 36C-16 18 -16 -18 10 -36Z'), 'blue', .6);

lesson({
  boards: [
    { title: 'Two ways to count the hours', lines: [
      ['A day has twenty-four hours. It runs from midnight, through noon, to the next midnight.', during(0, .3, at(X(0) + 10, 165, 1, moon)), during(.4, .6, at(X(12), 165, 1, sun)), during(.8, 1, at(X(24), 165, 1, moon))],
      ['The twelve-hour clock cuts the day into two halves.', during(0, .5, span(300, 0, 12, 'orange')), during(.5, 1, span(300, 12, 24, 'pink'))],
      ['It starts with twelve, then one, two, three, up to eleven. Then it starts again.', during(0, .55, count([[0, '12'], [1, '1'], [2, '2'], [3, '3'], [10.85, '11']], 262, 'orange')), during(.6, 1, count([[12.1, '12'], [13, '1'], [14, '2'], [15, '3'], [23, '11']], 262, 'pink'))],
      ['So it needs a.m. before noon, and p.m. from noon on.', during(.2, .5, label('a.m.', X(6), 370, 'orange', 52)), during(.6, 1, label('p.m.', X(18), 370, 'pink', 52))],
      ['The twenty-four-hour clock counts straight through, once.', during(.1, 1, span(520, 0, 24, 'green'))],
      ['It starts at zero, and the last hour is twenty-three.', count([[0, '0'], [1, '1'], [2, '2'], [3, '3'], [12, '12'], [15, '15'], [23, '23']], 482, 'green')],
    ] },
    { title: 'The same moment on both clocks', lines: [
      ['Say that school ends at three in the afternoon.', during(.1, .8, at(640, 170, 1.1, sun))],
      ['On the twelve-hour clock, three comes twice a day, so we add p.m.', during(.1, .6, label('3:00 p.m.', 340, 340, 'pink', 96)), during(.5, 1, label('12-hour clock', 340, 430, 'white', 48))],
      ['On the other clock, noon is twelve, and the count goes on: thirteen, fourteen, fifteen.', during(.1, .5, label('24-hour clock', 930, 430, 'white', 48)), during(.65, 1, label('15:00', 930, 340, 'green', 96))],
      ['The hour fifteen comes only once a day, so nobody can mix it up with the night.', during(.1, .8, label('15 comes once a day: no a.m. or p.m.', 600, 560, 'yellow', 52))],
    ] },
  ],
  turn: [
    ['Look at a clock or a phone at home.', during(0, .7, label('Look at a clock or a phone.', 640, 280, 'white', 58))],
    ['Does it count to twelve, or to twenty-three?', during(0, .8, label('Does it count to 12, or to 23?', 640, 410, 'green', 58))],
    2,
    ['How can you tell?', label('How can you tell?', 640, 530, 'yellow', 58)],
    1,
  ],
});
