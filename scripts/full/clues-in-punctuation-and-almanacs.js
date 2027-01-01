// One idea: a mark or a fact shows if a word means what it says, or implies something else.
// The gale, the guard dog and Mount Everest are not in the lesson, its practice or its exam.
const wind = together(...[[0, 0, 150], [-30, 34, 190], [10, 68, 130]].map(([x, y, long]) => trail(along(`M${x} ${y}C${x + long * .4} ${y - 22} ${x + long * .6} ${y + 22} ${x + long} ${y}`), 'blue', 7)));
const house = inTurn(shape([[-60, 0], [60, 0], [60, 70], [-60, 70]], 'white'), at(0, 0, 1, shape([[-84, 0], [0, -62], [84, 0]], 'orange'), { turn: 7 }));
const crate = shape([[-80, -40], [80, -40], [80, 60], [-80, 60]], 'orange');
/** The top of a dog's head, which looks over the crate. */
const dog = inTurn(
  trail(along('M-52 -40C-56 -104 56 -104 52 -40'), 'white', 7),
  together(blob(along('M-48 -72C-84 -84 -84 -34 -66 -22C-52 -34 -52 -52 -48 -72'), 'orange', .6), blob(along('M48 -72C84 -84 84 -34 66 -22C52 -34 52 -52 48 -72'), 'orange', .6)),
  together(...[-20, 20].map((x) => trail(ellipse(x, -60, 4, 5), 'white', 7))),
);
const kitten = inTurn(
  blob(ellipse(0, 0, 38, 34), 'pink', .3),
  together(shape([[-34, -16], [-30, -54], [-8, -32]], 'pink'), shape([[34, -16], [30, -54], [8, -32]], 'pink')),
  together(...[-13, 13].map((x) => trail(ellipse(x, -4, 3, 4), 'white', 6)), trail(ellipse(0, 6, 8, 6, 20, 160), 'white', 5), rule([-24, 10], [-52, 6], 'white', 4), rule([24, 10], [52, 6], 'white', 4)),
);
const shirt = (color) => blob(along('M-20 -38L-50 -18L-38 6L-26 -2V40H26V-2L38 6L50 -18L20 -38Q0 -22 -20 -38Z'), color, .5);
/** A high pile of shirts in a basket. */
const laundry = inTurn(
  shape([[-130, 70], [130, 70], [104, 150], [-104, 150]], 'blue'),
  ...[[[-84, 36, -12], [-28, 40, 8], [30, 38, -6], [86, 34, 14]], [[-56, -26, 16], [2, -22, -10], [58, -28, 8]], [[-28, -88, -14], [30, -86, 12]], [[2, -148, 6]]].map((row, r) => together(...row.map(([x, y, turn], i) => at(x, y, 1, shirt(['pink', 'yellow', 'green', 'orange'][(r + i) % 4]), { turn })))),
);
/** A line under the words between the commas, as wide as they are in the font. */
const between = (list, i, x, y, size) => (p) => {
  g.save(); g.font = `bold ${size}px ${FONT}`; const wide = list.map(([words]) => g.measureText(words).width); g.restore();
  const left = x - wide.reduce((a, b) => a + b, 0) / 2 + wide.slice(0, i).reduce((a, b) => a + b, 0) + size * .25;
  rule([left, y], [left + wide[i] - size * .25, y], 'yellow', 6)(p);
};
const GALE = [['The gale', 'white'], [',', 'yellow'], [' a very strong wind', 'white'], [',', 'yellow'], [' shook our roof.', 'white']];

lesson({
  boards: [
    { title: 'Clues in punctuation', lines: [
      ['Punctuation marks can be clues to what a word means.'],
      ['The gale, a very strong wind, shook our roof.', during(0, .9, together(...parts(GALE, 640, 190, 50))), during(.4, 1, together(at(870, 260, .8, wind), at(1100, 300, .8, house)))],
      ['The two commas hold the meaning. A gale is a very strong wind.', during(.1, .6, between(GALE, 2, 640, 212, 50)), during(.5, 1, from('commas: the literal meaning', 90, 290, 'yellow', 48))],
      ['Now read this one. Our "guard dog" hid from a kitten.', during(.3, 1, together(...parts([['Our ', 'white'], ['"', 'pink'], ['guard dog', 'white'], ['"', 'pink'], [' hid from a kitten.', 'white']], 640, 440, 50)))],
      ['Look at the quotation marks. Is this really a guard dog?', during(0, .3, at(830, 600, .9, crate)), during(.2, .6, at(830, 600, .9, dog)), during(.6, 1, at(1040, 600, 1, kitten))],
      ['The writer is joking. The marks warn you that the words imply something else.', during(.4, 1, together(from('quotation marks:', 90, 540, 'pink', 48), from('maybe a joke!', 90, 605, 'pink', 48)))],
    ] },
    { title: 'Clues in an almanac', lines: [
      ['Sometimes you need a fact. Our laundry is Mount Everest today.', during(.4, 1, label('Our laundry is Mount Everest today.', 640, 190, 'white', 52)), during(.5, 1, at(1020, 480, .95, laundry))],
      ['An almanac, a book or website of facts, tells you this.', during(.2, .8, from('Almanac:', 90, 300, 'blue', 52))],
      ['Mount Everest is the highest mountain in the world.', during(0, .9, together(from('Mount Everest is the highest', 90, 370, 'white', 48), from('mountain in the world.', 90, 430, 'white', 48)))],
      ['The almanac gives you the fact, and you work out the rest.', during(.5, 1, from('So the writer implies:', 90, 540, 'pink', 52))],
      ['That pile of laundry is very high!', during(0, .8, from('a very high pile!', 90, 610, 'yellow', 56))],
    ] },
  ],
  turn: [
    ['When you read today, look for quotation marks around one word.', during(0, .7, label('Find quotation marks around one word.', 640, 270, 'white', 52))],
    ['Does the word mean what it says,', during(0, .8, label('Does it mean what it says?', 640, 400, 'blue', 56))],
    ['or does the writer imply something else?', during(0, .8, label('Or something else?', 640, 520, 'pink', 58))],
    1.5,
  ],
});
