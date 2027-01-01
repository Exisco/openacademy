// The start of the tiny book, then its one sound: the short a in cat, hat and Sam.
// Where the hat goes, and who has it, are left for the child to read, because the lesson and the exam ask about them.
const sunHat = together(blob(along('M-34 0C-34 -54 34 -54 34 0Z'), 'green', .6), blob(along('M-74 8C-40 -18 40 -18 74 8C40 24 -40 24 -74 8Z'), 'green', .6));
const cat = inTurn(
  trail(along('M34 88C84 96 92 40 72 14'), 'orange', 12),
  blob(along('M-40 96C-54 30 -30 -18 0 -18C30 -18 54 30 40 96Z'), 'orange', .5),
  together(blob(along('M-38 -40L-34 -84L-10 -62L10 -62L34 -84L38 -40C38 -6 -38 -6 -38 -40Z'), 'orange', .5)),
  together(...[-14, 14].map((x) => trail(ellipse(x, -40, 3, 4), 'white', 6)), trail(along('M-10 -22Q-5 -15 0 -22Q5 -15 10 -22'), 'white', 5)),
  together(...[-1, 1].flatMap((side) => [-32, -22].map((y) => rule([side * 24, y], [side * 58, y - 4 + (y + 32) * .8], 'white', 3)))),
  trail(along('M0 96V66'), 'orange', 5),
);
const sam = (hands) => someone('yellow', { hands });
const word = ([a, b, c], x, y, size) => together(...parts([[a, 'white'], [b, 'yellow'], [c, 'white']], x, y, size));

lesson({
  boards: [
    { title: 'Sam and the cat', lines: [
      ['This is Sam.', during(0, .9, at(320, 270, 1.2, sam()))],
      ['Sam had a hat.', during(0, .5, at(320, 230, 1.2, sunHat)), during(.3, 1, label('Sam had a hat.', 320, 610, 'white', 60))],
      ['Sam had a cat.', during(0, .7, at(900, 390, 1.3, cat)), during(.4, 1, label('Sam had a cat.', 900, 610, 'white', 60))],
    ] },
    { title: 'The hat! The hat!', lines: [
      ['Oh no! The hat! The hat!', ready(at(320, 340, 1.2, sam([[-70, 20], [80, 10]]))), during(0, .6, at(880, 220, 1.2, sunHat, { turn: 18 })), during(.3, 1, together(trail(along('M480 250q50 -26 100 0t100 0'), 'white', 6), trail(along('M520 310q50 -26 100 0t100 0'), 'white', 6)))],
      ['Where does it go?', during(0, .7, label('Where does it go?', 850, 500, 'yellow', 60))],
    ] },
    { title: 'One sound', lines: [
      ['Look at these words.'],
      ['Cat.', word('cat', 250, 300, 150)],
      ['Hat.', word('hat', 630, 300, 150)],
      ['Sam.', word('Sam', 1010, 300, 150)],
      ['They have the same sound in the middle.', during(0, .6, label('a', 630, 530, 'yellow', 190))],
      ['To say it, open your mouth wide, and smile.', during(.2, .9, label('Open wide, and smile!', 610, 650, 'white', 54))],
    ] },
  ],
  turn: [
    ['Can you read this word?', word('dad', 350, 370, 170)],
    2,
    ['Dad!'],
    ['And this one?', word('gas', 900, 370, 170)],
    2,
    ['Gas!'],
    ['Now read the whole book, and find the hat!', during(0, .7, label('Read the book!', 610, 600, 'yellow', 64))],
  ],
});
