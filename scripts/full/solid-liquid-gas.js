// One idea: two questions tell a solid, a liquid and a gas apart. The key, the fish sauce and the soap bubble are not in the lesson, its practice or its exam.
const glass = trail([[-60, -110], [-52, 110], [52, 110], [60, -110]], 'white', 7);
const bowl = trail(along('M-150 -30C-140 90 -70 100 0 100C70 100 140 90 150 -30'), 'white', 7);
const key = inTurn(blob(ellipse(-52, 0, 30, 30), 'orange', .5), rule([-22, 0], [78, 0], 'orange', 11), rule([48, 0], [48, 24], 'orange', 10), rule([72, 0], [72, 28], 'orange', 10));
const bubble = (r) => together(trail(ellipse(0, 0, r, r), 'pink', 6), during(.4, 1, together(...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, far = r * (.2 + .075 * i); return trail(ellipse(far * Math.cos(a), far * Math.sin(a), 4, 4), 'white', 6); }))));
const cross = (x, y) => together(rule([x - 20, y - 20], [x + 20, y + 20], 'red', 8), rule([x + 20, y - 20], [x - 20, y + 20], 'red', 8));
const tick = (x, y) => (p) => check(x - 22, y - 24, p, { size: 46 });
const head = (x, words, color) => label(words, x, 160, color, 60);

lesson({
  boards: [
    { title: 'Solid, liquid or gas', lines: [
      ['Put a key in a glass, then in a bowl. It keeps its own shape, so it is a solid.', during(0, .2, at(190, 290, .8, glass)), during(.15, .35, at(190, 308, .7, key, { turn: 90 })), during(.35, .5, at(190, 520, .8, bowl)), during(.45, .65, at(180, 556, .8, key)), during(.7, 1, head(190, 'solid', 'orange'))],
      ['Now pour fish sauce from a glass into a bowl.', during(0, 1, together(at(560, 290, .8, glass), (p) => tint([[517, 300], [519, 375], [601, 375], [603, 300]], 'yellow', .6 * Math.min(seg(p, .1, .35), 1 - seg(p, .55, 1))))), during(.5, 1, together(at(560, 520, .8, bowl), (p) => tint(ellipse(560, 566, 92, 32, 0, 180), 'yellow', .6 * p)))],
      ['Its shape changes to fit, but there is just as much fish sauce. It is a liquid.', during(.5, 1, head(560, 'liquid', 'yellow'))],
      ['What is in a soap bubble? Air! It spreads out until it fills all the space inside.', during(.2, .6, at(980, 320, 1, bubble(105)))],
      ['That is a gas.', during(0, .8, head(980, 'gas', 'pink'))],
    ] },
    { title: 'Ask two questions', lines: [
      ['So when you want to know what something is, ask two questions.'],
      ['Does it keep its own shape?', during(0, .7, from('Same shape?', 330, 180, 'green', 50))],
      ['And does it take up the same amount of space?', during(0, .7, from('Same space?', 770, 180, 'blue', 50))],
      ['A solid keeps both.', during(0, .4, from('Solid', 80, 310, 'orange', 60)), during(.4, .7, tick(470, 292)), during(.7, 1, tick(910, 292))],
      ['A liquid changes its shape, but not its space.', during(0, .3, from('Liquid', 80, 440, 'yellow', 60)), during(.3, .6, cross(470, 422)), during(.7, 1, tick(910, 422))],
      ['And a gas changes both, because it spreads out to fill whatever holds it.', during(0, .2, from('Gas', 80, 570, 'pink', 60)), during(.2, .4, cross(470, 552)), during(.4, .6, cross(910, 552))],
    ] },
  ],
  turn: [
    ['Pick something from your table or your bag.', during(0, .8, label('Pick one thing near you.', 640, 270, 'white', 58))],
    ['Ask the two questions.', during(0, .8, label('Same shape?  Same space?', 640, 400, 'green', 58))],
    2,
    ['Is it a solid, a liquid or a gas?', during(0, .8, label('Solid, liquid or gas?', 640, 530, 'yellow', 62))],
    1.5,
  ],
});
