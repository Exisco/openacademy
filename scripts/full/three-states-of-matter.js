// The lesson's own Mara and the sack, and then classmates who act as particles. One idea: how the particles move explains the three states.
// Water in three states is left for the lesson. The practice asks for dots in three boxes, so this shows children, as the explanation does.
const sack = (color, much) => blob(along('M-60 -96C-20 -84 20 -84 60 -96C50 -70 50 -60 64 -40C100 10 104 90 70 104H-70C-104 90 -100 10 -64 -40C-50 -60 -50 -70 -60 -96'), color, much);
const ice = inTurn(shape([[-70, -40], [40, -40], [40, 70], [-70, 70]], 'blue'), trail([[-70, -40], [-36, -76], [74, -76], [40, -40]], 'blue', 8), trail([[74, -76], [74, 34], [40, 70]], 'blue', 8));
const bottle = inTurn(trail(along('M-20 -110H20V-70C20 -54 50 -48 50 -16V84Q50 98 36 98H-36Q-50 98 -50 84V-16C-50 -48 -20 -54 -20 -70Z'), 'white', 7), (p) => tint([[-46, -6], [46, -6], [46, 90], [-46, 90]], 'blue', .5 * p));
const kid = (x, y, color) => together(blob(ellipse(x, y, 25, 25), color, .5), ...[-8, 8].map((d) => trail(ellipse(x + d, y - 5, 2, 2), 'white', 5)), trail(ellipse(x, y + 4, 10, 8, 20, 160), 'white', 4));
const group = (spots, color) => inTurn(...spots.map(([x, y]) => kid(x, y, color)));
const shiver = (x, y) => together(trail([[x, y - 14], [x - 9, y], [x, y + 14]], 'white', 4), trail([[x + 12, y - 14], [x + 3, y], [x + 12, y + 14]], 'white', 4));
const way = (a, b) => (p) => arrow(a, b, p, { color: C.white, width: 6 });

lesson({
  boards: [
    { title: 'Is the sack empty?', lines: [
      ['Mara sees ice, a bottle of water and a sack that looks empty.', during(0, .3, at(210, 290, 1.1, ice)), during(.3, .6, at(600, 290, 1.1, bottle)), during(.6, 1, at(980, 290, 1.1, sack('orange', .2)))],
      ['But the sack is full of air, and air is matter too.', during(.1, .6, together(...[[940, 300], [1010, 280], [960, 365], [1025, 350]].map(([x, y]) => trail(ellipse(x, y, 15, 9, 20, 320), 'white', 5))))],
      ['Ice keeps its shape, so it is a solid.', during(.3, .9, label('solid', 210, 490, 'blue', 62))],
      ['Water flows, so it is a liquid.', during(.3, .9, label('liquid', 600, 490, 'green', 62))],
      ['Air spreads out in every direction, so it is a gas.', during(.4, 1, label('gas', 980, 490, 'orange', 62))],
      ['These are three states of matter.', during(.1, .8, label('3 states of matter', 600, 620, 'yellow', 62))],
    ] },
    { title: 'What if your classmates were particles?', lines: [
      ['All matter is made of tiny particles. Imagine that your classmates are the particles.'],
      ['In a solid, they stand close together in rows, and can only shiver in place.', during(0, .5, group([0, 1, 2].flatMap((c) => [0, 1].map((r) => [150 + c * 60, 290 + r * 60])), 'blue')), during(.5, .8, together(shiver(98, 320), shiver(322, 320))), during(.3, .8, label('solid', 210, 490, 'blue', 60)), during(.7, 1, label('stay in place', 210, 560, 'white', 46))],
      ['In a liquid, they are still close, but they can walk past one another. That is why it flows.', during(0, .4, group([[540, 300], [598, 270], [655, 306], [562, 366], [622, 352], [680, 372]], 'green')), during(.4, .65, together(way([520, 222], [690, 222]), way([690, 416], [520, 416]))), during(.3, .6, label('liquid', 600, 490, 'green', 60)), during(.5, .8, label('walk past', 600, 560, 'white', 46))],
      ['In a gas, they run all over the playground, far from one another.', during(0, .5, group([[860, 200], [1000, 290], [1135, 190], [880, 400], [1140, 395], [1000, 165]], 'orange')), during(.5, .75, together(way([895, 215], [945, 240]), way([1035, 280], [1095, 255]), way([910, 380], [960, 345]), way([1110, 375], [1065, 335]))), during(.3, .7, label('gas', 1000, 490, 'orange', 60)), during(.7, 1, label('run far apart', 1000, 560, 'white', 46))],
    ] },
  ],
  turn: [
    ['Act out the three states with your family or your classmates.', during(0, .7, label('Act out a solid, a liquid and a gas.', 640, 280, 'white', 54))],
    ['How close will you stand? How will you move?', during(0, .8, label('How close? How do you move?', 640, 400, 'green', 56))],
    ['Can someone guess which state you are?', during(0, .8, label('Who can guess your state?', 640, 520, 'yellow', 58))],
    1,
  ],
});
