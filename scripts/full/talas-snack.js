// One idea: sharing lets a friend have some, or use a thing with us. It stays away from the story's own events, because the exam asks about those.
const oval = (x, y, rx, ry, a = 0, b = 360, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
  const r = (a + (b - a) * i / n) * Math.PI / 180;
  return [x + rx * Math.cos(r), y + ry * Math.sin(r)];
});
const trace = (points, color = 'white', width = 6) => (p) => stroke(points, p, { color: C[color], width });
const filled = (points, color, much = .3) => (p) => { tint(points, color, much * seg(p, .7, 1)); trace(points, color)(seg(p, 0, .8)); };
const still = (ink) => () => ink(1);

/** A child whose head is at x and y, 200 tall. `side` is where the raised hand is: 1 is right, -1 is left. */
const child = (x, y, color, side, bunches) => {
  const clothes = bunches ? [[x - 20, y + 48], [x + 20, y + 48], [x + 52, y + 140], [x - 52, y + 140]] : [[x - 32, y + 48], [x + 32, y + 48], [x + 32, y + 140], [x - 32, y + 140]];
  const hair = bunches ? [filled(oval(x - 52, y - 14, 15, 22), color, .6), filled(oval(x + 52, y - 14, 15, 22), color, .6), trace(oval(x, y, 40, 40, 200, 340), color, 12)] : [trace(oval(x, y, 40, 40, 185, 355), color, 14)];
  return inTurn(
    trace(oval(x, y, 40, 40)),
    (p) => hair.forEach((ink) => ink(p)),
    (p) => [-14, 14].forEach((dx) => trace(oval(x + dx, y - 4, 3, 4, 0, 360, 10), 'white', 5)(p)),
    trace(oval(x, y + 8, 18, 14, 160, 20)),
    shape(clothes, color),
    rule([x + side * 26, y + 66], [x + side * 90, y + 50], 'white', 6),
    rule([x - side * 26, y + 66], [x - side * 62, y + 112], 'white', 6),
    rule([x - 16, y + 142], [x - 16, y + 198], 'white', 6),
    rule([x + 16, y + 142], [x + 16, y + 198], 'white', 6),
  );
};
const balloon = (x, y, color, hand) => (p) => {
  filled(oval(x, y, 33, 41, 90, 450), color, .45)(seg(p, 0, .7));
  rule([x, y + 42], hand, color, 3)(seg(p, .6, 1));
};

const ROSA = [280, 370], NICO = [860, 370], HAND = [370, 420], HAND2 = [950, 420];
const KEPT = [[370, 172, 'orange'], [450, 172, 'green'], [330, 264, 'yellow'], [410, 264, 'pink']];
const GIVEN = [[490, 264, 'blue', 910, 264], [570, 264, 'orange', 990, 264], [530, 172, 'purple', 950, 172]];
const rosa = child(...ROSA, 'pink', 1, true), nico = child(...NICO, 'blue', 1, false);
const names = [label('Rosa', 280, 622, 'pink', 48), label('Nico', 860, 622, 'blue', 48)];
/** Three balloons that go from Rosa's hand to Nico's. */
const giving = (p) => {
  const q = p * p * (3 - 2 * p), between = (a, b) => a + (b - a) * q;
  GIVEN.forEach(([x, y, color, x2, y2]) => balloon(between(x, x2), between(y, y2), color, HAND.map((v, k) => between(v, HAND2[k])))(1));
};

const LEFT = [545, 410], RIGHT = [735, 410], POLE = 640;
const drop = ([x, y]) => rule([x, y], [x - 9, y + 30], 'blue', 5);
const RAIN = [[130, 150], [250, 110], [350, 190], [180, 270], [300, 330], [110, 400], [230, 460], [340, 540], [930, 110], [1060, 170], [1150, 110], [960, 270], [1090, 320], [980, 440], [1130, 470], [1030, 540]].map(drop);

lesson({
  boards: [
    { title: 'Sharing with a friend', lines: [
      ["Tala's Snack is a story about sharing."],
      ['This is Rosa.', during(0, .8, rosa), during(.5, 1, names[0])],
      ['This is Nico.', during(0, .8, nico), during(.5, 1, names[1])],
      ['Rosa has many balloons.', inTurn(...[...KEPT, ...GIVEN].map(([x, y, color]) => balloon(x, y, color, HAND)))],
      ['Nico has no balloons.', during(.3, 1, label('no balloons', 860, 260, 'white', 48))],
      ['What can Rosa do?', label('?', 610, 520, 'yellow', 150)],
      1,
    ] },
    { title: 'Rosa shares', lines: [
      ['Rosa gives some balloons to Nico.', ...[rosa, nico, ...names, ...KEPT.map(([x, y, color]) => balloon(x, y, color, HAND))].map(still), during(.25, .85, giving)],
      ['Rosa still has some,', label('has some', 280, 676, 'white', 44)],
      ['and Nico has some too.', label('has some too', 860, 676, 'white', 44)],
      ['Now they can both play!'],
      ['That is sharing!', during(0, .7, label('sharing', 580, 540, 'yellow', 76)), during(.6, 1, rule([465, 562], [695, 562], 'yellow'))],
    ] },
  ],
  turn: [
    ['Oh no, it is raining!', inTurn(...RAIN)],
    ['Rosa and Nico have just one umbrella.', during(0, .5, child(...LEFT, 'pink', 1, true), child(...RIGHT, 'blue', -1, false)),
      during(.5, 1, rule([POLE, 205], [POLE, 500], 'yellow', 7), shape([[POLE, 215], [POLE + 14, 325], [POLE - 14, 325]], 'yellow'))],
    ['How can they share it?', label('How can they share it?', 640, 678, 'white', 50)],
    3,
    ['They can stand under it together!', during(0, .6, filled([...oval(POLE, 330, 250, 125, 180, 360), ...straight([890, 330], [390, 330])], 'yellow', .35)),
      during(.4, .8, trace(oval(POLE, 330, 120, 125, 180, 360), 'yellow', 4))],
    ['That is sharing too!'],
  ],
});
