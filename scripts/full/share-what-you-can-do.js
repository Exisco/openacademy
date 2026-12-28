// One idea: find what you can do, grow it with a small habit, then share it with one person.
// Kiko and the kites are not in the lesson, because its practice and its exam tell about other children.
const kite = (color) => inTurn(
  shape([[0, -80], [54, -14], [0, 66], [-54, -14]], color),
  together(rule([0, -80], [0, 66], 'white', 4), rule([-54, -14], [54, -14], 'white', 4)),
  trail(along('M0 66q-26 20 0 40t0 40'), 'white', 5),
);
const kiko = (hands) => someone('green', { hands }), sister = someone('pink', { hair: 'bunches', hands: [[-62, 112], [60, 40]] });
const days = together(...[0, 1, 2, 3, 4].map((i) => { const x = 480 + i * 66; return during(i * .15, i * .15 + .4, together(shape([[x, 260], [x + 54, 260], [x + 54, 314], [x, 314]], 'blue'), (p) => check(x + 12, 268, seg(p, .5, 1), { size: 32 }))); }));

lesson({
  boards: [
    { title: 'Share what you can do', lines: [
      ['Kiko makes kites.', during(0, .6, at(280, 300, 1.15, kiko([[-62, 112], [84, 30]]))), during(.4, 1, together(at(520, 250, 1, kite('orange')), trail(along('M376 334Q440 330 520 236'), 'white', 3)))],
      ['He says, "It is only a hobby."', during(0, .8, from('"It is only a hobby."', 660, 230, 'green', 50))],
      ['But a talent does not need a stage.', during(0, .8, from('A talent does not', 660, 340, 'yellow', 50)), during(.5, 1, from('need a stage.', 660, 405, 'yellow', 50))],
      ['It is something you do well, or can learn with practice.'],
    ] },
    { title: 'Three steps', lines: [
      ['One. Find it. What do you enjoy?', during(0, .4, label('1. Find it', 220, 180, 'orange', 56)), during(.2, .8, at(220, 320, 1, kite('orange')))],
      ['Two. Grow it, with a small habit.', during(0, .4, label('2. Grow it', 640, 180, 'blue', 56)), during(.3, 1, days)],
      ['After lunch, I will make kites for ten minutes.', during(0, .4, label('After lunch,', 640, 400, 'white', 44)), during(.3, .8, label('I will make kites', 640, 455, 'white', 44)), during(.6, 1, label('for 10 minutes.', 640, 510, 'white', 44))],
      ['Three. Share it. Start with one person.', during(0, .4, label('3. Share it', 1050, 180, 'pink', 56)), during(.3, .7, label('with one person', 1050, 540, 'white', 44))],
      ['Kiko shows his little sister how to make a kite.', during(0, .4, at(965, 310, .8, kiko([[-62, 112], [60, 50]]))), during(.2, .6, at(1150, 338, .64, sister)), during(.6, 1, at(1056, 330, .5, kite('orange')))],
      ['He is not showing off. He is helping!', during(0, .8, label('Sharing helps someone.', 600, 640, 'yellow', 58))],
    ] },
  ],
  turn: [
    ['What do you enjoy doing?', label('What do you enjoy doing?', 640, 270, 'orange', 58)],
    2,
    ['Who could you share it with?', label('Who could you share it with?', 640, 410, 'pink', 58)],
    2,
    ['You choose what to share, and with whom.', during(0, .8, label('You choose!', 610, 550, 'yellow', 62))],
  ],
});
