// One idea: a plant has two systems, and each needs the other. A sunflower shows it, because the lesson, its practice and its exam use other plants.
// 0, 0 is where the stem comes out of the soil.
const petals = together(...Array.from({ length: 12 }, (_, i) => at(0, -262, 1, blob(ellipse(0, -42, 10, 20), 'yellow', .5), { turn: i * 30 })));
const flower = together(during(0, .8, petals), during(.7, 1, blob(ellipse(0, -262, 24, 24), 'orange', .6)));
const STEM = along('M0 0C10 -70 -8 -150 0 -200'), stem = trail(STEM, 'green', 11);
const LEAF = along('M0 0C16 -46 70 -58 112 -40C94 2 40 22 0 0');
const leaves = together(at(4, -66, 1, blob(LEAF, 'green')), at(0, -106, 1, blob(LEAF, 'green'), { flip: true }));
const ROOTS = ['M0 0C6 40 -6 90 2 140', 'M0 18C-30 50 -50 60 -70 112', 'M0 18C30 50 50 60 74 106', 'M0 6C-50 22 -90 26 -124 64', 'M0 6C50 22 90 26 126 62'].map(along), roots = together(...ROOTS.map((points) => trail(points, 'orange', 8)));
const soil = rule([80, 470], [560, 470], 'white', 5);
const plant = together(at(320, 470, 1, stem), at(320, 470, 1, leaves), at(320, 470, 1, flower));
/** Goes over a part of the plant in white, only while its line is spoken. */
const glow = (...lines) => (p) => { if (p > 0 && p < 1) at(320, 470, 1, together(...lines.map((points) => trail(points, 'white', 12))))(1); };
const onStem = (y, flip) => LEAF.map(([u, v]) => [flip ? -u : u, y + v]);
/** An arrow beside a drawing, from one height to another. */
const flow = (x, from, to, color) => (p) => arrow([x, from], [x, to], p, { color: C[color], width: 9 });

lesson({
  boards: [
    { title: 'Roots and shoots', lines: [
      ['Most plants have two main systems.', during(0, .2, soil), during(.1, .4, at(320, 470, 1, stem)), during(.3, .6, at(320, 470, 1, leaves)), during(.5, .8, at(320, 470, 1, flower)), during(.7, 1, at(320, 470, 1, roots))],
      ['The shoot system is usually above the ground.', during(0, .4, from('Shoot system', 640, 180, 'green', 56))],
      ['The stem holds up the leaves, and carries water to them.', during(0, .7, from('stem: holds up, carries water', 640, 250, 'white', 42)), glow(STEM)],
      ['The leaves make food, using sunlight, water and air.', during(0, .6, from('leaves: make food', 640, 315, 'white', 42)), glow(onStem(-66), onStem(-106, true))],
      ['The flowers make seeds.', from('flowers: make seeds', 640, 380, 'white', 42), glow(ellipse(0, -262, 68, 68))],
      ['The root system is usually under the ground.', during(0, .4, from('Root system', 640, 490, 'orange', 56))],
      ['The roots hold the plant in the soil,', during(0, .6, from('hold the plant', 640, 555, 'white', 42)), glow(...ROOTS)],
      ['and take in water and minerals.', during(0, .7, from('take in water, minerals', 640, 620, 'white', 42))],
    ] },
    { title: 'They work together', lines: [
      ['The two systems work together.', ...[soil, plant, at(320, 470, 1, roots)].map(ready)],
      ['The roots send water up to the leaves.', during(0, .6, flow(620, 580, 200, 'blue')), during(.3, .8, from('water goes up', 660, 290, 'blue', 56))],
      ['The leaves send food down to the roots.', during(0, .6, flow(1130, 200, 560, 'yellow')), during(.3, .8, from('food goes down', 660, 460, 'yellow', 56))],
    ] },
  ],
  turn: [
    ['Look at a plant near you.', label('Look at a plant near you.', 640, 230, 'white', 54)],
    ['Which parts can you see?', label('Which parts can you see?', 640, 350, 'green', 58)],
    2,
    ['Which parts are hiding?', label('Which parts are hiding?', 640, 470, 'orange', 58)],
    2,
  ],
});
