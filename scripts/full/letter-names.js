// One idea: a letter has a name and a sound, and we spell with the names. "Mop" is not a word in the lesson, its practice or its exam.
const mop = inTurn(rule([0, -120], [0, 40], 'orange', 11), together(...[-54, -32, -11, 11, 32, 54].map((x) => trail(along(`M${x / 4} 40C${x / 2} 60 ${x} 70 ${x} 116`), 'blue', 10))), rule([-24, 40], [24, 40], 'orange', 14));
const ROWS = ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ'], COLORS = ['yellow', 'green', 'blue', 'pink', 'orange'];
const row = (r) => inTurn(...[...ROWS[r]].map((big, i) => together(label(big, 112 + i * 127, 210 + r * 135, COLORS[(i + r) % 5], 66), label(big.toLowerCase(), 170 + i * 127, 210 + r * 135, 'white', 54))));

lesson({
  boards: [
    { title: 'The names of the letters', lines: [
      ['Look at this letter.', during(0, .8, label('M', 250, 350, 'yellow', 260))],
      ['Its name is M.', during(0, .7, from('name: "em"', 470, 220, 'green', 60))],
      ['It also has a sound.', during(0, .7, from('sound: the start of mop', 470, 330, 'orange', 54))],
      ['Listen to the start of this word: mop.', during(.4, 1, at(1100, 510, .75, mop))],
      ['The name and the sound are not the same!'],
      ['We use letter names when we spell.', during(.2, .8, label('We spell with letter names.', 480, 470, 'white', 50))],
      ['M, O, P.', inTurn(label('M', 320, 620, 'yellow', 110), label('O', 480, 620, 'green', 110), label('P', 640, 620, 'pink', 110))],
      ['Mop!', during(0, .5, rule([265, 645], [690, 645]))],
    ] },
    { title: 'All 26 letters', lines: [
      ['Say the names with me!'],
      ['A, B, C, D, E, F, G, H, I.', row(0)],
      ['J, K, L, M, N, O, P, Q, R.', row(1)],
      ['S, T, U, V, W, X, Y, Z.', row(2)],
      ['A big letter and its small letter have the same name.', during(.2, .9, label('Big and small: the same name!', 600, 620, 'yellow', 56))],
    ] },
  ],
  turn: [
    ['Find a short word near you.', during(0, .8, label('Find a short word near you.', 640, 280, 'white', 58))],
    ['Point to each letter.', during(0, .8, label('Point to each letter.', 640, 400, 'green', 58))],
    2,
    ['Say its name!', label('Say its name!', 640, 520, 'yellow', 64)],
    1,
  ],
});
