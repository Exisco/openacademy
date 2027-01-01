// One idea: an ordinal number tells a place in a line, so ask where the line starts.
// The things in line differ from those in the lesson, its practice and its exam. The children and the jeepney are the lesson's own story.
const NAMES = [['1st', 'first'], ['2nd', 'second'], ['3rd', 'third'], ['4th', 'fourth'], ['5th', 'fifth']], KIDS = [['pink', 'bunches'], ['blue', 'short'], ['green', 'long'], ['orange', 'short'], ['purple', 'bun']];
const jeepney = inTurn(
  shape([[-120, -70], [120, -70], [120, 50], [-120, 50]], 'yellow'),
  together(...[-95, -25, 45].map((x) => trail([[x, -45], [x + 50, -45], [x + 50, -5], [x, -5], [x, -45]], 'white', 5))),
  together(...[-65, 65].map((x) => blob(ellipse(x, 55, 28, 28), 'white', .3))),
);
const kidX = (i) => 460 + i * 165;
const place = (i) => [NAMES[i][1][0].toUpperCase() + NAMES[i][1].slice(1) + '.', during(0, .5, label(NAMES[i][0], kidX(i), 490, 'yellow', 58)), during(.3, 1, label(NAMES[i][1], kidX(i), 550, 'white', 44))];
/** The short forms from one place to another, one by one. */
const places = (first, last, x, y) => inTurn(...Array.from({ length: last - first + 1 }, (_, i) => label(`${first + i}th`, x + i * 106, y, 'yellow', 42)));
const CAPS = ['pink', 'blue', 'green', 'orange', 'yellow'], capX = (i) => 300 + i * 165;
const caps = (y) => together(...CAPS.map((color, i) => during(i * .12, i * .12 + .4, together(blob(ellipse(capX(i), y, 46, 46), color, .6), trail(ellipse(capX(i), y, 32, 32), color, 4)))));
const go = (a, b) => (p) => arrow(a, b, p, { color: C.white, width: 9 });
const star = (x, y, color) => blob([...Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 24 : 56, a = -Math.PI / 2 + i * Math.PI / 5; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), [x, y - 56]].flatMap((point, i, all) => i ? straight(all[i - 1], point, 6) : [point]), color, .6);

lesson({
  boards: [
    { title: 'First to twentieth', lines: [
      ['These children line up for a jeepney ride.', during(0, .3, at(205, 330, 1, jeepney)), during(.2, 1, inTurn(...KIDS.map(([color, hair], i) => at(kidX(i), 240, .82, someone(color, { hair })))))],
      ['The line starts here.', during(0, .6, label('start', 205, 490, 'white', 50))],
      ...[0, 1, 2, 3, 4].map(place),
      ['Sixth, seventh, eighth, ninth, tenth.', places(6, 10, 100, 615)],
      ['Eleventh, twelfth, thirteenth, fourteenth, fifteenth.', places(11, 15, 100, 675)],
      ['Sixteenth, seventeenth, eighteenth, nineteenth, twentieth!', places(16, 20, 630, 675)],
    ] },
    { title: 'Where does the line start?', lines: [
      ['Here are five bottle caps.', caps(210)],
      ['Start at the left. Pink is first!', during(0, .3, go([130, 210], [220, 210])), during(.3, 1, inTurn(...CAPS.map((_, i) => label(NAMES[i][0], capX(i), 320, i ? 'white' : 'pink', 54))))],
      ['Now start at the right.', during(0, .5, caps(460)), during(.5, 1, go([1130, 460], [1040, 460]))],
      ['Yellow is first, and pink is fifth!', inTurn(...[4, 3, 2, 1, 0].map((i) => label(NAMES[4 - i][0], capX(i), 570, i ? i === 4 ? 'yellow' : 'white' : 'pink', 54)))],
      ['So always ask where the line starts.'],
    ] },
  ],
  turn: [
    ['Here are six stars.', inTurn(...['purple', 'orange', 'green', 'blue', 'pink', 'yellow'].map((color, i) => star(260 + i * 140, 310, color)))],
    ['Start at the right.', go([1130, 310], [1040, 310])],
    ['Which star is third?', label('Which star is 3rd?', 610, 480, 'white', 58)],
    3,
    ['The blue star is third. Great job!', during(0, .4, frame({ x: 628, y: 258, w: 104, h: 104 })), during(.3, .8, label('The blue star is 3rd!', 610, 600, 'blue', 58))],
  ],
});
