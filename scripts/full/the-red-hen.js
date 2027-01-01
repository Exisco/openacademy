// The start of the tiny book, then its one sound: the short e in red, hen and pen.
// The rain, the end of the chase and what Meg finds are left for the child to read. Yes and vet are not in the lesson, its practice or its exam.
const redHen = inTurn(
  blob(along('M-70 -14C-110 -34 -122 -74 -104 -96C-84 -84 -60 -60 -36 -40C-6 -30 20 -44 34 -84C40 -112 86 -112 90 -78C94 -50 82 20 44 48C4 74 -62 58 -76 20C-80 8 -78 -4 -70 -14Z'), 'red', .6),
  together(blob(along('M40 -98C34 -128 54 -128 58 -110C62 -132 82 -126 78 -104'), 'orange', .7), shape([[90, -84], [116, -74], [90, -66]], 'yellow')),
  together(trail(ellipse(68, -82, 4, 4), 'white', 7), trail(along('M-34 -2C-24 32 16 30 26 -4'), 'white', 5)),
  together(rule([-14, 58], [-14, 96], 'yellow', 7), rule([18, 56], [18, 96], 'yellow', 7), rule([-14, 96], [4, 96], 'yellow', 7), rule([18, 96], [36, 96], 'yellow', 7)),
);
const fence = together(...Array.from({ length: 6 }, (_, i) => shape([[i * 84 - 13, -60], [i * 84, -78], [i * 84 + 13, -60], [i * 84 + 13, 70], [i * 84 - 13, 70]], 'white')), rule([-20, -28], [440, -28], 'white', 6), rule([-20, 34], [440, 34], 'white', 6));
const meg = (hands) => someone('blue', { hair: 'bunches', hands });
const short = ([a, b, c], x, y, size) => together(...parts([[a, 'white'], [b, 'yellow'], [c, 'white']], x, y, size));

lesson({
  boards: [
    { title: 'The red hen', lines: [
      ['This is Meg.', at(170, 290, 1.15, meg())],
      ['Meg had a red hen.', during(0, .7, at(400, 400, 1.1, redHen)), during(.4, 1, label('Meg had a red hen.', 310, 610, 'white', 50))],
      ['The red hen had a pen.', during(0, .4, at(900, 330, 1, redHen)), during(.3, .8, at(700, 420, 1, fence)), during(.5, 1, label('The red hen had a pen.', 870, 610, 'white', 50))],
    ] },
    { title: 'Run, hen, run!', lines: [
      ['Oh no! The hen ran and ran!', during(0, .6, at(960, 350, 1.25, redHen, { turn: -8 })), during(.4, 1, together(...[300, 350, 400].map((y) => trail(along(`M700 ${y}h90`), 'white', 6))))],
      ['Can Meg get the hen?', during(0, .6, at(420, 300, 1.2, meg([[-70, 90], [92, 40]]))), during(.3, 1, label('Can Meg get the hen?', 620, 640, 'yellow', 60))],
    ] },
    { title: 'One sound', lines: [
      ['Look at these words.'],
      ['Red.', short('red', 250, 300, 150)],
      ['Hen.', short('hen', 630, 300, 150)],
      ['Pen.', short('pen', 1010, 300, 150)],
      ['They have the same sound in the middle.', during(0, .6, label('e', 630, 530, 'yellow', 190))],
      ['Open your mouth just a little to say it.', during(.2, .9, label('Open just a little!', 610, 650, 'white', 54))],
    ] },
  ],
  turn: [
    ['Can you read this word?', short('yes', 350, 370, 170)],
    2,
    ['Yes!'],
    ['And this one?', short('vet', 900, 370, 170)],
    2,
    ['Vet! A vet is an animal doctor.', during(.3, .9, label('an animal doctor', 900, 460, 'green', 50))],
    ['Now read the book, and see what the hen does!', during(0, .7, label('Read the book!', 610, 600, 'yellow', 64))],
  ],
});
