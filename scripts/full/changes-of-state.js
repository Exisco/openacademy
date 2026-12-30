// One idea: heat taken in or given off decides which way the state changes. Coconut oil shows a flowchart, because the lesson, its practice and its exam use other materials.
const STATES = [[190, 'solid', 'orange'], [610, 'liquid', 'blue'], [1040, 'gas', 'pink']];
const cube = inTurn(shape([[-46, -26], [28, -26], [28, 48], [-46, 48]], 'orange'), together(rule([-46, -26], [-20, -52], 'orange', 6), rule([28, -26], [54, -52], 'orange', 6), rule([-20, -52], [54, -52], 'orange', 6), rule([54, -52], [54, 22], 'orange', 6), rule([54, 22], [28, 48], 'orange', 6)));
const glass = inTurn(trail([[-46, -56], [-38, 50], [38, 50], [46, -56]], 'white', 7), blob([[-42, -12], [-38, 46], [38, 46], [42, -12]], 'blue', .5));
const cloud = together(...[[-54, -30], [-14, -48], [36, -36], [62, 6], [18, 0], [-34, 14], [-62, 44], [4, 46], [48, 48]].map(([x, y]) => blob(ellipse(x, y, 7, 7), 'pink', .9)));
const way = (a, b, y, up, color) => (p) => arrow([a, y], [b, y], p, { color: C[color], width: 8, ctrl: [(a + b) / 2, y + up] });
const jar = (fill, much, wave) => inTurn(trail(along('M-62 -70V60Q-62 78 -44 78H44Q62 78 62 60V-70'), 'white', 7), shape([[-70, -96], [70, -96], [70, -70], [-70, -70]], 'white'), blob(along(wave ? 'M-56 -28C-30 -44 -20 -12 6 -28C28 -42 38 -16 56 -28V56Q56 72 42 72H-42Q-56 72 -56 56Z' : 'M-56 -28H56V56Q56 72 42 72H-42Q-56 72 -56 56Z'), fill, much));
const step = (words, x, color) => label(words, x, 480, color, 50);

lesson({
  boards: [
    { title: 'Four changes of state', lines: [
      ['Matter can be a solid, a liquid or a gas, and heat can change it.', inTurn(...STATES.map(([x, name, color], i) => together(at(x, 370, 1, [cube, glass, cloud][i]), label(name, x, 476, color, 50))))],
      ['When a solid takes in heat, it becomes a liquid. This is melting.', during(.1, .5, way(290, 500, 330, -110, 'yellow')), during(.6, 1, label('melting', 395, 250, 'yellow', 50))],
      ['A liquid that takes in heat becomes a gas. This is evaporation.', during(.1, .5, way(710, 920, 330, -110, 'yellow')), during(.6, 1, together(label('evaporation', 815, 250, 'yellow', 50), label('heat taken in', 605, 165, 'yellow', 50)))],
        ['Now the other way. A gas gives off heat and becomes a liquid. This is condensation.', during(.2, .6, way(920, 710, 430, 110, 'green')), during(.7, 1, label('condensation', 815, 555, 'green', 50))],
      ['And a liquid that gives off heat becomes a solid. This is freezing.', during(.1, .5, way(500, 290, 430, 110, 'green')), during(.6, 1, together(label('freezing', 395, 555, 'green', 50), label('heat given off', 605, 645, 'green', 50)))],
    ] },
    { title: 'A flowchart for coconut oil', lines: [
      ['A flowchart shows steps in order. In a cool room, coconut oil can be solid.', during(.4, .9, at(200, 310, 1, jar('white', .7))), during(.7, 1, step('solid', 200, 'white'))],
      ['Put the jar in the sun. The oil takes in heat and melts.', during(.2, .5, way(300, 520, 310, -30, 'yellow')), during(.4, .7, label('melting', 410, 250, 'yellow', 48)), during(.5, .9, at(620, 310, 1, jar('yellow', .5, true))), during(.8, 1, step('liquid', 620, 'yellow'))],
      ['Back in the cool room, it gives off heat and becomes solid again.', during(.1, .4, way(720, 940, 310, -30, 'green')), during(.3, .7, label('freezing', 830, 250, 'green', 48)), during(.5, .9, at(1040, 310, 1, jar('white', .7))), during(.8, 1, step('solid', 1040, 'white'))],
      ['It is coconut oil the whole time. Only its state changes.', during(.1, .8, label('Always coconut oil: only its state changes.', 600, 640, 'orange', 48))],
    ] },
  ],
  turn: [
    ['Look for one change of state at home today.', during(0, .7, label('Find one change of state at home.', 640, 270, 'white', 54))],
    ['What did it start as, and what did it become?', during(0, .8, label('Start: ___   End: ___', 640, 400, 'blue', 58))],
    ['Was heat taken in, or given off?', during(0, .8, label('Heat taken in, or given off?', 640, 530, 'yellow', 56))],
    1.5,
  ],
});
