// One idea: every living thing needs the same four things. A duck shows them, because the lesson, its practice and its exam use other animals.
// How plants make their food is left for the lesson, because the exam asks about it.
const trace = (points, color = 'white', width = 7) => (p) => stroke(points, p, { color: C[color], width });
const filled = (points, color, much = .3) => (p) => { tint(points, color, much * seg(p, .7, 1)); trace(points, color)(seg(p, 0, .8)); };
/** A smooth line through curves of four points each, the last point of one being the first of the next. */
const bend = (...points) => {
  const at = [];
  for (let i = 0; i + 3 < points.length; i += 3) {
    const [a, b, c, d] = points.slice(i, i + 4);
    for (let n = 0; n <= 12; n++) {
      const t = n / 12, u = 1 - t;
      at.push([0, 1].map((k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]));
    }
  }
  return at;
};
const place = (points, x, y, size) => points.map(([u, v]) => [x + u * size, y + v * size]);
const round = (x, y, rx, ry, a = 0, b = 360) => Array.from({ length: 37 }, (_, i) => {
  const r = (a + (b - a) * i / 36) * Math.PI / 180;
  return [x + rx * Math.cos(r), y + ry * Math.sin(r)];
});

/** A duck that looks to the right, about 340 wide and 300 tall at size 1. */
const DUCK = bend([-150, -20], [-90, 20], [10, 10], [50, -10], [65, -40], [40, -60], [45, -95], [50, -150], [140, -150], [140, -90], [140, -50], [105, -40], [120, 10], [140, 110], [40, 125], [-20, 120], [-100, 115], [-145, 50], [-150, -20]);
const duck = (x, y, size) => {
  const part = (...points) => place(points, x, y, size);
  return inTurn(
    filled(place(DUCK, x, y, size), 'yellow'),
    (p) => { shape(part([139, -106], [195, -86], [136, -70]), 'orange')(p); trace(round(x + 104 * size, y - 102 * size, 5 * size, 6 * size), 'white', 7)(p); },
    trace(place(bend([-80, 35], [-60, 95], [30, 95], [50, 30]), x, y, size), 'yellow'),
    ...[-10, 40].map((leg) => trace(part([leg, 122], [leg, 165], [leg + 28, 165]), 'orange')),
  );
};

/** The four needs, each about 170 wide with its middle at x and y. */
const wind = (y, x) => bend([x - 85, y], [x - 45, y - 32], [x - 25, y - 32], [x, y], [x + 25, y + 32], [x + 45, y + 32], [x + 85, y]);
const air = (x, y) => inTurn(...[-45, 0, 45].map((dy) => trace(wind(y + dy, x))));
const water = (x, y) => filled(place(bend([0, -80], [20, -40], [55, -10], [55, 25], [55, 90], [-55, 90], [-55, 25], [-55, -10], [-20, -40], [0, -80]), x, y, 1), 'blue', .5);
const food = (x, y) => inTurn(
  filled([...round(x, y, 85, 70, 0, 180), [x + 85, y]], 'orange'),
  (p) => [[-50, -14], [-18, -14], [14, -14], [46, -14], [-34, -34], [-2, -34], [30, -34], [-16, -54], [14, -54]].forEach(([dx, dy], i) => trace(round(x + dx, y + dy, 10, 5), 'white', 5)(seg(p, i / 12, i / 12 + .25))),
);
const shelter = (x, y) => inTurn(
  shape([[x - 65, y - 10], [x + 65, y - 10], [x + 65, y + 70], [x - 65, y + 70]], 'pink'),
  shape([[x - 95, y - 10], [x, y - 80], [x + 95, y - 10]], 'pink'),
  trace([[x - 20, y + 70], [x - 20, y + 22], [x + 20, y + 22], [x + 20, y + 70]], 'white'),
);

const person = (x, y) => inTurn(
  filled(round(x, y - 105, 38, 38), 'pink'),
  (p) => [-13, 13].forEach((dx) => trace(round(x + dx, y - 110, 3, 4), 'white', 6)(p)),
  trace(round(x, y - 100, 16, 13, 160, 20), 'white', 6),
  shape([[x - 32, y - 60], [x + 32, y - 60], [x + 32, y + 35], [x - 32, y + 35]], 'pink'),
  (p) => { rule([x - 32, y - 45], [x - 72, y + 10], 'white', 7)(p); rule([x + 32, y - 45], [x + 72, y + 10], 'white', 7)(p); },
  (p) => [-16, 16].forEach((dx) => rule([x + dx, y + 38], [x + dx, y + 105], 'white', 7)(p)),
);
const LEAF = bend([0, 0], [15, -50], [70, -60], [100, -45], [85, 0], [40, 20], [0, 0]);
const plant = (x, y) => inTurn(
  trace(bend([x, y + 100], [x + 6, y + 40], [x - 6, y - 40], [x, y - 90]), 'green', 9),
  ...[[1, 55], [-1, 20], [1, -25], [-1, -55]].map(([side, dy]) => filled(LEAF.map(([u, v]) => [x + side * u, y + dy + v]), 'green')),
  trace([[x - 90, y + 102], [x + 90, y + 102]], 'orange'),
);

const board1 = { duck: duck(610, 360, 1), air: [240, 210], water: [1010, 210], food: [240, 490], shelter: [1010, 480] };
const missing = parts([['If one is missing for too long, ', 'white'], ['it gets weak.', 'yellow']], 610, 665, 46);

lesson({
  boards: [
    { title: 'What living things need', lines: [
      ['This duck is a living thing.', during(.1, 1, board1.duck)],
      ['It needs four things to stay alive.', during(.2, .8, label('4 needs', 620, 640, 'yellow', 60))],
      ['It needs air.', during(0, .7, air(...board1.air)), during(.5, 1, label('air', 240, 335, 'white', 54))],
      ['It breathes in, and it breathes out.'],
      ['It needs water.', during(0, .7, water(...board1.water)), during(.5, 1, label('water', 1010, 335, 'blue', 54))],
      ['It drinks from the pond.'],
      ['It needs food.', during(0, .8, food(...board1.food)), during(.5, 1, label('food', 240, 620, 'orange', 54))],
      ['It eats grains of rice.'],
      ['And it needs shelter.', during(0, .8, shelter(...board1.shelter)), during(.5, 1, label('shelter', 1010, 620, 'pink', 54))],
      ['A shelter is a safe place to live.'],
    ] },
    { title: 'All living things', lines: [
      ['People,', person(240, 290), during(.4, 1, label('people', 240, 465, 'pink', 50))],
      ['animals,', duck(615, 285, .7), during(.4, 1, label('animals', 615, 465, 'yellow', 50))],
      ['and plants are living things.', during(0, .6, plant(1000, 290)), during(.4, .8, label('plants', 1000, 465, 'green', 50))],
      ['They all need air, water, food and shelter.', during(.2, 1, inTurn(...[['air', 200, 'white'], ['water', 440, 'blue'], ['food', 690, 'orange'], ['shelter', 960, 'pink']].map(([word, x, color]) => label(word, x, 580, color, 62))))],
      ['If one is missing for too long,', missing[0]],
      ['a living thing gets weak.', missing[1]],
    ] },
  ],
  turn: [
    ['Find an animal near you.', label('Find an animal near you.', 640, 230, 'white', 50)],
    ['Where does it get its air,', air(200, 390), during(.5, 1, label('air?', 200, 530, 'white', 50))],
    ['its water,', water(480, 390), during(.3, 1, label('water?', 480, 530, 'blue', 50))],
    ['its food,', food(760, 400), during(.3, 1, label('food?', 760, 530, 'orange', 50))],
    ['and its shelter?', shelter(1040, 390), during(.3, 1, label('shelter?', 1040, 530, 'pink', 50))],
    1,
  ],
});
