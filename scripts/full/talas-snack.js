// The story of the lesson, up to the moment when Tala shares. One idea: sharing means that a friend has some too.
// What Omar says, and why Tala shares, are left for the child to read, because the exam asks about them.
const oval = (x, y, rx, ry, a = 0, b = 360, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
  const r = (a + (b - a) * i / n) * Math.PI / 180;
  return [x + rx * Math.cos(r), y + ry * Math.sin(r)];
});
const trace = (points, color = 'white', width = 7) => (p) => stroke(points, p, { color: C[color], width });
const filled = (points, color, much = .3) => (p) => { tint(points, color, much * seg(p, .7, 1)); trace(points, color)(seg(p, 0, .8)); };
const still = (ink) => () => ink(1);

/** A child whose head is at x and y, 265 tall. The raised hand is on `side`: 1 is right, -1 is left. `quiet` draws a small straight mouth. */
const SIZE = 1.35;
const child = (x, y, color, side, { bunches = false, quiet = false } = {}) => {
  const at = (dx, dy) => [x + dx * SIZE, y + dy * SIZE], round = (dx, dy, rx, ry, ...rest) => oval(...at(dx, dy), rx * SIZE, ry * SIZE, ...rest);
  const clothes = (bunches ? [[-20, 48], [20, 48], [52, 140], [-52, 140]] : [[-32, 48], [32, 48], [32, 140], [-32, 140]]).map((corner) => at(...corner));
  const hair = bunches ? [filled(round(-52, -14, 15, 22), color, .6), filled(round(52, -14, 15, 22), color, .6), trace(round(0, 0, 40, 40, 200, 340), color, 15)] : [trace(round(0, 0, 40, 40, 185, 355), color, 18)];
  return inTurn(
    trace(round(0, 0, 40, 40)),
    (p) => hair.forEach((ink) => ink(p)),
    (p) => [-14, 14].forEach((dx) => trace(round(dx, -4, 3, 4, 0, 360, 10), 'white', 6)(p)),
    quiet ? rule(at(-10, 18), at(10, 18), 'white', 6) : trace(round(0, 8, 18, 14, 160, 20)),
    shape(clothes, color),
    rule(at(side * 26, 66), at(side * 90, 50), 'white', 7),
    rule(at(-side * 26, 66), at(-side * 62, 112), 'white', 7),
    rule(at(-16, 142), at(-16, 198), 'white', 7),
    rule(at(16, 142), at(16, 198), 'white', 7),
  );
};

const bend = ([a, b, c, d], n = 10) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [0, 1].map((k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]);
});
const BODY = [[[20, 50], [4, 80], [24, 112], [62, 113]], [[62, 113], [86, 114], [98, 104], [120, 106]], [[120, 106], [129, 107], [132, 98], [126, 91]], [[126, 91], [113, 76], [110, 32], [66, 29]], [[66, 29], [46, 28], [30, 33], [20, 50]]].flatMap((c) => bend(c));
const LEAF = [[[54, 24], [64, 4], [88, 2], [104, 10]], [[104, 10], [94, 26], [74, 32], [54, 24]]].flatMap((c) => bend(c));
/** A mango with its middle at x and y, about 80 wide. */
const mango = (x, y) => {
  const place = (points) => points.map(([u, v]) => [x + (u - 70) * .72, y + (v - 70) * .72]);
  const body = place(BODY), leaf = place(LEAF);
  return (p) => {
    tint(body, 'orange', .6 * seg(p, .5, .8)); trace(body, 'orange', 6)(seg(p, 0, .7));
    tint(leaf, 'green', .6 * seg(p, .9, 1)); trace(leaf, 'green', 5)(seg(p, .7, 1));
  };
};

const TALA = [300, 250], OMAR = [880, 250];
const KEPT = [196, 432], HELD = [462, 296], GIVEN = [718, 296];
const tala = child(...TALA, 'pink', 1, { bunches: true }), names = [label('Tala', 300, 590, 'pink', 54), label('Omar', 880, 590, 'blue', 54)];
const giving = (p) => mango(HELD[0] + (GIVEN[0] - HELD[0]) * p * p * (3 - 2 * p), HELD[1] - 40 * Math.sin(Math.PI * p))(1);

lesson({
  boards: [
    { title: "Tala's snack", lines: [
      ["Let's meet Tala.", during(0, .9, tala), during(.6, 1, names[0])],
      ['It is snack time.'],
      ['Tala has two mangoes.', during(.3, 1, inTurn(mango(...HELD), mango(...KEPT)))],
      ['This is Omar.', during(0, .9, child(...OMAR, 'blue', -1, { quiet: true })), during(.6, 1, names[1])],
      ['Omar has no snack.', label('no snack', 880, 656, 'white', 48)],
      ['What can Tala do?', label('?', 590, 520, 'yellow', 170)],
      2,
    ] },
    { title: 'Tala shares', lines: [
      ['Look! Tala gives a mango to Omar.', ...[tala, child(...OMAR, 'blue', -1), ...names, mango(...KEPT)].map(still), during(.3, .85, giving)],
      ['Tala has some,', label('has some', 300, 656, 'white', 48)],
      ['and Omar has some too.', label('has some too', 880, 656, 'white', 48)],
      ['That is sharing!', during(0, .7, label('sharing', 590, 500, 'yellow', 84)), during(.6, 1, rule([465, 526], [715, 526], 'yellow'))],
      ['When we share, a friend has some too.'],
    ] },
  ],
  turn: [
    ['How do you think Omar feels?', during(0, .7, child(420, 300, 'blue', 1)), during(.5, .8, mango(582, 346)), during(.5, 1, label('How does Omar feel?', 640, 660, 'white', 54))],
    3,
    ['Now read the story,', during(0, .8, shape([[780, 300], [930, 330], [930, 500], [780, 470]], 'green'), shape([[930, 330], [1080, 300], [1080, 470], [930, 500]], 'green'))],
    ['to find out what comes next!', during(0, .7, label('Read the story!', 930, 250, 'yellow', 50))],
  ],
});
// Trial
