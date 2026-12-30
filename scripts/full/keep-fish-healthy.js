// The lesson's own Mang Isko. One idea: look at the fish every day, and keep the pond clean, so that most diseases never start.
// It shows what healthy fish look like. The names of the diseases, and what to do step by step, are left for the lesson.
const BODY = along('M-230 6C-190 -62 -90 -96 20 -84C104 -74 160 -34 202 -18V32C160 50 104 84 20 94C-90 104 -190 70 -230 6Z');
const fish = (color) => inTurn(
  blob(BODY, color, .25),
  together(blob(along('M202 -18C230 -34 264 -70 292 -80C276 -34 276 42 292 92C264 82 230 52 202 32Z'), 'orange', .5), blob(along('M-62 -92C-40 -140 50 -144 112 -106L118 -66C56 -86 0 -90 -62 -92Z'), 'orange', .5)),
  together(trail(ellipse(-164, -14, 13, 13), 'white', 6), trail(ellipse(-164, -14, 3, 3), 'white', 7), trail(along('M-104 -64C-72 -28 -72 42 -104 76'), 'white', 6), trail(along('M-230 6C-216 15 -206 16 -194 13'), 'white', 6)),
);
const tick = (x, y) => (p) => check(x, y - 34, p, { size: 36 });
const sign = (words, x, y, color, lineFrom, lineTo) => together(during(0, .5, from(words, x, y, color, 46)), during(.4, .7, rule(lineFrom, lineTo, color, 5)), during(.7, 1, tick(x - 52, y)));
const point = (words, y, color) => together(during(0, .3, tick(620, y)), during(.1, .9, from(words, 680, y, color, 50)));
const water = (y) => trail(along('M70 0C110 -18 150 18 190 0C230 -18 270 18 310 0C350 -18 390 18 430 0C470 -18 500 14 530 0').map(([x, v]) => [x, y + v]), 'blue', 7);
const small = (color) => together(blob(ellipse(0, 0, 40, 20), color, .4), shape([[38, 0], [66, -20], [66, 20]], color), trail(ellipse(-20, -4, 2, 3), 'white', 5));

lesson({
  boards: [
    { title: 'Look at the fish', lines: [
      ['Mang Isko raises tilapia, and he looks at them every day.', during(.1, .9, at(600, 370, 1, fish('blue')))],
      ['Healthy fish come up to eat, and swim normally.', during(0, .8, sign('eats and swims well', 140, 180, 'yellow', [330, 200], [400, 330]))],
      ['Their eyes are clear.', sign('clear eyes', 140, 560, 'pink', [290, 515], [424, 378])],
      ['Their skin has no sores, and no white dots.', during(0, .8, sign('no sores or dots', 590, 600, 'green', [720, 555], [690, 440]))],
      ['And their fins are whole, not torn.', during(0, .8, sign('whole fins', 900, 180, 'orange', [960, 200], [880, 300]))],
      ['If something changes, he can act early.'],
    ] },
    { title: 'Look after the pond', lines: [
      ['Bacteria and parasites can make fish sick, but strong fish in a good pond stay well more easily.', during(.2, .6, water(245)), during(.2, .6, trail(along('M50 215H72C90 440 150 560 300 560C450 560 510 440 528 215H550'), 'orange', 8)), during(.6, 1, together(at(210, 340, 1, small('orange')), at(390, 420, 1, small('yellow'), { flip: true }), at(270, 480, 1, small('pink'))))],
      ['He keeps it clean and full of oxygen.', point('clean water, oxygen', 200, 'blue')],
      ['He gives the right amount of feed, and removes leftovers.', point('the right feed', 290, 'yellow')],
      ["He doesn't put in too many fish, because crowded fish are stressed.", point('not too many fish', 380, 'green')],
      ['And he keeps new fish apart first, to see that they are healthy.', point('new fish apart first', 470, 'pink')],
      ["If a fish looks sick, don't touch it. Tell an adult.", during(0, .5, from("A sick fish? Don't touch it.", 590, 580, 'white', 44)), during(.5, 1, from('Tell an adult!', 590, 645, 'white', 46))],
    ] },
  ],
  turn: [
    ['The next time an adult takes you to see live fish,', during(0, .8, label('See live fish with an adult.', 640, 280, 'white', 58))],
    ['look at the eyes, the skin and the fins.', during(0, .9, label('Eyes?  Skin?  Fins?', 640, 410, 'yellow', 60))],
    ['Do the fish look healthy to you?', during(0, .8, label('Do they look healthy?', 640, 540, 'green', 58))],
    1.5,
  ],
});
