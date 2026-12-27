// Tess tells about her family. One idea: some facts are for everyone, and some are private.
// Tess isn't in the lesson, because its practice asks about Lara's family. Nobody is counted, because the exam asks for that.
const flower = (color) => inTurn(
  trail(along('M0 110C6 70 -4 40 0 18'), 'green', 7),
  blob(along('M2 78C22 50 46 50 60 58C48 82 24 88 2 78'), 'green'),
  together(...[0, 72, 144, 216, 288].map((a) => at(0, 0, 1, blob(ellipse(0, -27, 13, 18), color, .5), { turn: a }))),
  blob(ellipse(0, 0, 11, 11), 'yellow', .7),
);
const baby = inTurn(
  trail(ellipse(0, 0, 40, 40)),
  trail(along('M-6 -40C-10 -62 14 -62 8 -46'), 'green', 7),
  together(...[-14, 14].map((x) => trail(ellipse(x, -4, 3, 4), 'white', 6)), trail(ellipse(0, 8, 14, 12, 160, 20))),
  blob(along('M-34 34C-62 60 -58 140 0 144C58 140 62 60 34 34'), 'green'),
);
const home = inTurn(
  shape([[-70, -10], [70, -10], [70, 80], [-70, 80]], 'blue'),
  shape([[-96, -10], [0, -90], [96, -10]], 'blue'),
  trail([[-20, 80], [-20, 26], [20, 26], [20, 80]], 'white'),
);
const phone = together(during(0, .6, trail(along('M-38 -84H38Q50 -84 50 -72V72Q50 84 38 84H-38Q-50 84 -50 72V-72Q-50 -84 -38 -84'), 'pink')),
  during(.5, 1, together(...[-44, -8, 28].flatMap((y) => [-24, 0, 24].map((x) => trail(ellipse(x, y, 4, 4), 'white', 7))), rule([-10, 62], [10, 62], 'white', 6))));
const lock = inTurn(trail(along('M-20 0V-22C-20 -50 20 -50 20 -22V0'), 'yellow', 8), blob(along('M-32 0H32V44H-32V0'), 'yellow', .6));
const FAMILY = [[210, 260, 1, 'pink', 'bunches', 'Tess'], [500, 235, 1.13, 'orange', 'long', 'Mama'], [790, 235, 1.13, 'blue', 'gray', 'Lolo']];
const member = ([x, y, size, color, hair, name], late = .5) => together(during(0, .8, at(x, y, size, someone(color, { hair }))), during(late, 1, label(name, x, 510, color, 50)));

lesson({
  boards: [
    { title: 'My family and me', lines: [
      ['This is Tess.', member(FAMILY[0])],
      ['Tess lives with her mama,', member(FAMILY[1])],
      ['her lolo,', member(FAMILY[2])],
      ['and her baby brother, Gio.', during(0, .7, at(1070, 316, .95, baby)), during(.4, 1, label('Gio', 1070, 510, 'green', 50))],
      ['They like to grow flowers together.', during(.2, 1, inTurn(...[['pink', 230], ['orange', 420], ['blue', 610], ['pink', 800], ['orange', 990]].map(([color, x]) => at(x, 580, .95, flower(color)))))],
      ['Lolo showed Tess how.'],
      ['Her family is part of who she is!'],
    ] },
    { title: 'What can Tess share?', lines: [
      ['Tess can tell her class what her family likes to do.', during(.1, .6, together(...[-70, 0, 70].map((x, i) => at(230 + x, 260, .95, flower(['pink', 'orange', 'blue'][i]))))), during(.5, 1, label('what we do', 230, 460, 'green', 50)), during(.8, 1, (p) => check(208, 490, p, { size: 46 }))],
      ['But her address is private,', during(0, .7, at(650, 270, 1.05, home)), during(.4, .9, label('address', 650, 460, 'blue', 50)), during(.7, 1, at(650, 530, .8, lock))],
      ['and so is the phone number.', during(0, .7, at(1030, 270, 1.05, phone)), during(.4, .9, label('phone number', 1030, 460, 'pink', 50)), during(.7, 1, at(1030, 530, .8, lock))],
      ['Those are only for people who keep her safe,', during(.2, .9, label('only for people who keep you safe', 610, 650, 'yellow', 50))],
      ['such as her teacher, or a nurse.'],
      ['If a stranger asks, tell a grown-up you trust.'],
    ] },
  ],
  turn: [
    ['Draw your family.', during(0, .8, shape([[440, 200], [840, 200], [840, 480], [440, 480]], 'white')), during(.4, 1, together(at(560, 300, .7, someone('orange', { hair: 'long' })), at(720, 315, .62, someone('blue'))))],
    ['What do you like to do together?', label('What do you like to do together?', 640, 570, 'white', 52)],
    2,
    ['Tell someone at home!', label('Tell someone at home!', 600, 660, 'yellow', 52)],
  ],
});
