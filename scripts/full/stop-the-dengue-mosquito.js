// One idea: no still water, no new mosquitoes. The voice speaks only English, so the four Filipino words are written and not spoken.
// What to do about a fever, and when these mosquitoes bite, are left for the lesson.
const mosquito = inTurn(
  together(blob(ellipse(0, 0, 44, 11), 'white', .5), trail(ellipse(-54, 0, 13, 13), 'white', 6), rule([-66, 6], [-96, 30], 'white', 4)),
  together(blob(along('M-10 -8C0 -70 60 -76 64 -56C66 -36 20 -14 4 -8'), 'blue', .3), blob(along('M-20 -8C-30 -60 20 -96 34 -80C42 -64 10 -20 -6 -8'), 'blue', .3)),
  together(...[[-28, -58], [-18, -32], [-6, -8], [8, 18], [20, 42], [32, 68]].map(([a, b]) => trail([[a, 9], [(a + b) / 2, 34], [b, 64]], 'white', 4))),
);
const pail = trail([[-80, -70], [-58, 80], [58, 80], [80, -70]], 'orange', 9);
const water = (color = 'blue') => (p) => { tint([[-72, -18], [-59, 74], [59, 74], [72, -18]], color, .45 * p); trail([[-72, -18], [72, -18]], color, 6)(p); };
const eggs = together(...[-44, -24, -4, 16, 36].map((x, i) => blob(ellipse(x, -8 + (i % 2) * 9, 6, 4), 'white', .9)));
const cap = together(trail([[-52, -22], [-52, 22], [52, 22], [52, -22]], 'pink', 8), (p) => tint([[-48, -8], [-48, 18], [48, 18], [48, -8]], 'blue', .7 * p));
const stepRow = (ink, word, words, i, color) => together(during(0, .5, at(150, 180 + i * 122, .62, ink)), during(.1, .5, from(word, 260, 195 + i * 122, color, 58)), during(.4, 1, from(words, 530, 195 + i * 122, 'white', 52)));
const drops = together(...[[92, 20], [116, 52], [96, 78]].map(([x, y]) => blob(ellipse(x, y, 7, 11), 'blue', .9)));
const sunny = together(blob(ellipse(0, 0, 36, 36), 'yellow', .6), ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return rule([50 * Math.cos(a), 50 * Math.sin(a)], [74 * Math.cos(a), 74 * Math.sin(a)], 'yellow', 7); }));

lesson({
  boards: [
    { title: 'It starts in still water', lines: [
      ['Dengue is a sickness. A mosquito can carry it.', during(0, .7, at(210, 250, 1.3, mosquito))],
      ['This mosquito lays its eggs in still water.', during(0, .6, at(530, 300, 1.25, together(pail, water()))), during(.5, .9, at(530, 300, 1.25, eggs)), during(.4, 1, label('still water', 530, 470, 'blue', 52))],
      ['Still water stays in one place. Even a bottle cap of it is enough!', during(.4, .8, at(950, 330, 1.2, cap)), during(.5, 1, label('a bottle cap', 950, 470, 'pink', 52))],
      ['In about a week, there can be new mosquitoes.', during(0, .5, boxes(7, 100, 560, 'yellow')), during(.1, .5, label('about 1 week', 280, 665, 'yellow', 48)), during(.5, 1, together(at(640, 590, .55, mosquito), at(800, 620, .55, mosquito), at(960, 585, .55, mosquito)))],
    ] },
    { title: 'No still water, no new mosquitoes', lines: [
      ['So let us take the water away. Turn over pails and cans.', during(.4, 1, stepRow(at(0, 0, 1, pail, { turn: 180 }), 'Taob', 'turn it over', 0, 'orange'))],
      ['Pour out water that nobody needs.', stepRow(together(at(-10, 0, 1, pail, { turn: 60 }), drops), 'Taktak', 'pour it out', 1, 'blue')],
      ['Keep things dry.', stepRow(sunny, 'Tuyo', 'keep it dry', 2, 'yellow')],
      ['And cover the water that you want to keep.', stepRow(together(pail, water(), rule([-98, -84], [98, -84], 'green', 15)), 'Takip', 'cover it', 3, 'green')],
      ['Do this every week, and always with an adult.', during(.1, .8, label('every week, with an adult', 600, 675, 'pink', 54))],
    ] },
  ],
  turn: [
    ['Ask an adult to walk around your home with you.', during(0, .7, label('Walk around with an adult.', 640, 280, 'white', 58))],
    ['Where does water stay still?', during(0, .8, label('Where is the still water?', 640, 400, 'yellow', 60))],
    ['Never lean over a deep drum. An adult checks the deep ones.', during(0, .7, label('Never lean over a deep drum!', 640, 520, 'pink', 58))],
    1,
  ],
});
