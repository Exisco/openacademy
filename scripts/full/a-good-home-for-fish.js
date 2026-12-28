// One idea: before anyone digs a fishpond, four things must be right: the place, the water, the fish and the farmer.
// It checks no site and counts no fish, because the practice and the exam ask for that.
const LAND = [[70, 290], [270, 340], [325, 520], [560, 520], [612, 400], [660, 402], [780, 560]];
const land = trail(LAND.flatMap((point, i) => i ? straight(LAND[i - 1], point, 12) : [point]), 'orange', 10);
const water = shape([[293, 414], [606, 414], [560, 514], [328, 514]], 'blue');
const fish = together(blob(along('M-62 0C-36 -46 36 -44 66 0C36 44 -36 46 -62 0'), 'green'), blob(along('M-60 0L-104 -34C-94 -12 -94 12 -104 34L-60 0'), 'green'), trail(ellipse(38, -9, 3, 3), 'white', 6));
const flow = (a, b, ctrl) => (p) => arrow(a, b, p, { color: C.blue, width: 9, ctrl });
const need = (i, name, note) => [during(0, .4, from(`${i + 1}. ${name}`, 830, 165 + i * 120, ['orange', 'blue', 'green', 'pink'][i], 54)), during(.4, .9, from(note, 870, 215 + i * 120, 'white', 40))];

lesson({
  boards: [
    { title: 'A good home for fish', lines: [
      ['This farmer wants a fishpond.', during(.1, .8, at(160, 178, .55, someone('pink')))],
      ['Before anyone digs, check four things.'],
      ['One. The place. Clay soil holds water,', ...need(0, 'The place', 'clay, a gentle slope'), during(.2, .9, land)],
      ['and on a gentle slope, water can flow in, and drain out.', during(.3, .6, flow([195, 297], [318, 398], [300, 318])), during(.6, .9, flow([572, 498], [778, 528]))],
      ['Two. The water. It must be clean, and last all year.', ...need(1, 'The water', 'clean, all year'), during(.2, .9, water)],
      ['Three. The fish. Choose the right kind,', ...need(2, 'The fish', 'kind and number'), during(.4, 1, at(400, 465, .5, fish))],
      ['and the right number. Too many fish use up the oxygen.', during(0, .3, at(510, 475, .5, fish))],
      ['Four. The farmer, who feeds the fish, and watches the water.', ...need(3, 'The farmer', 'feeds and watches')],
      ['When all four are right, it can be a good home!', during(0, .8, label('Check all four before anyone digs!', 560, 655, 'yellow', 50))],
    ] },
  ],
  turn: [
    ['With an adult, look at some land near you.', during(0, .8, label('With an adult, look at some land.', 640, 230, 'white', 52))],
    ['What is the soil like?', label('What is the soil like?', 640, 340, 'orange', 54)],
    1,
    ['Is there clean water all year?', label('Is there clean water all year?', 640, 440, 'blue', 54)],
    1,
    ['Who could teach you more?', label('Who could teach you more?', 610, 540, 'pink', 54)],
    1,
  ],
});
