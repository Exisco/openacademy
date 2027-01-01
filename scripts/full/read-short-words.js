// One idea: say the three sounds, join them, and read the word again. Van, kid, log and jug are not in the lesson, its practice or its exam.
// The voice can't say one sound alone, so the child says the sounds in the silences.
const tile = (letter, x, y, color) => together(during(0, .6, shape([[x - 72, y - 90], [x + 72, y - 90], [x + 72, y + 90], [x - 72, y + 90]], color)), during(.4, 1, label(letter, x, y + 42, 'white', 130)));
const spelled = ([a, b, c], x, y) => inTurn(tile(a, x - 170, y, 'blue'), tile(b, x, y, 'yellow'), tile(c, x + 170, y, 'blue'));
const slide = (x, y) => (p) => arrow([x - 235, y], [x + 245, y], p, { color: C.green, width: 9 });
const van = inTurn(
  blob(along('M-150 60V-70Q-150 -90 -130 -90H60Q84 -90 98 -66L128 -14L150 -4Q160 2 160 14V60Z'), 'orange', .5),
  together(shape([[-20, -66], [54, -66], [86, -14], [-20, -14]], 'white'), shape([[-126, -66], [-44, -66], [-44, -14], [-126, -14]], 'white')),
  together(...[-84, 92].map((x) => blob(ellipse(x, 62, 30, 30), 'white', .4))),
);
const wood = inTurn(blob(along('M-110 -44H90V44H-110C-134 44 -134 -44 -110 -44Z'), 'orange', .4), blob(ellipse(92, 0, 26, 44), 'yellow', .4), trail(ellipse(92, 0, 11, 20), 'yellow', 5), together(rule([-90, -14], [20, -14], 'orange', 5), rule([-60, 16], [50, 16], 'orange', 5)));
const pitcher = inTurn(blob(along('M-56 -80H52L84 -96L62 -60C96 0 84 80 50 92H-50C-84 80 -92 -10 -56 -80Z'), 'blue', .4), trail(along('M-72 -40C-140 -60 -140 60 -78 44'), 'blue', 10));
const three = ([a, b, c], x, y) => together(...parts([[a, 'white'], [b, 'yellow'], [c, 'white']], x, y, 130));

lesson({
  boards: [
    { title: 'Read a short word', lines: [
      ['Look! Here are three letters.', spelled('van', 330, 280)],
      ['Touch each one, and say its sound.', inTurn(...[160, 330, 500].map((x) => blob(ellipse(x, 415, 13, 13), 'pink', .9)))],
      2,
      ['Now slide your finger, and join the sounds.', during(.1, .9, slide(330, 480))],
      1.2,
      ['Van!', at(930, 290, 1.35, van)],
      ['Read it again, a little faster. Van!', during(.3, 1, label('van!', 930, 520, 'white', 100))],
    ] },
    { title: 'Look at the middle', lines: [
      ['The middle letter here is a vowel.', during(.3, 1, label('a   e   i   o   u', 640, 185, 'yellow', 70))],
      ['Kid.', during(0, .7, three('kid', 340, 370)), during(.3, 1, at(340, 450, .8, someone('green')))],
      ['Log.', during(0, .7, three('log', 900, 370)), during(.3, 1, at(900, 500, 1.1, wood))],
      ['Start at the left, and look at all three letters.', during(.1, .7, together((p) => arrow([215, 395], [475, 395], p, { color: C.green, width: 7 }), (p) => arrow([775, 395], [1035, 395], p, { color: C.green, width: 7 })))],
    ] },
  ],
  turn: [
    ['Say the three sounds, and join them.', during(0, .7, spelled('jug', 400, 330))],
    3,
    ['Jug!', at(930, 330, 1.2, pitcher)],
    ['Now make your own word cards!', during(0, .8, label('Make your own word cards!', 610, 580, 'yellow', 62))],
  ],
});
