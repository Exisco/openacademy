// One idea: ask what is happening to the fish, and you know the branch. No kind of fish is named, because the practice and the exam name many.
/** A fish that looks right, about 170 wide. */
const fish = (color) => together(
  during(0, .7, blob(along('M-62 0C-36 -46 36 -44 66 0C36 44 -36 46 -62 0'), color)),
  during(.4, .8, blob(along('M-60 0L-104 -34C-94 -12 -94 12 -104 34L-60 0'), color)),
  during(.8, 1, together(trail(ellipse(38, -9, 3, 3), 'white', 6), trail(ellipse(8, 0, 16, 22, -55, 55), color, 5))),
);
const wave = (y) => along(`M-150 ${y}q25 -18 50 0t50 0t50 0t50 0t50 0t50 0`);
const pond = inTurn(
  trail(along('M-165 0L-140 0L-105 130L105 130L140 0L165 0'), 'orange', 9),
  trail(along('M-128 34q21 -14 42 0t42 0t42 0t42 0t42 0t42 0'), 'blue', 6),
  together(at(-40, 72, .5, fish('green')), at(56, 100, .5, fish('green'))),
  // Feed that falls from a scoop.
  together(shape([[-60, -86], [-20, -104], [4, -78], [-30, -58]], 'white'), rule([-60, -80], [-140, -100], 'white', 9)),
  together(...[[-14, -44], [10, -34], [-4, -14], [22, -8], [6, 10]].map(([x, y]) => trail(ellipse(x, y, 4, 4), 'yellow', 6))),
);
const hook = inTurn(
  trail(wave(0), 'blue', 6),
  rule([-140, -46], [40, -118], 'orange', 9),
  trail(along('M40 -118L40 40'), 'white', 4),
  trail(along('M40 40C40 74 6 74 8 48'), 'white', 6),
  at(-70, 74, .62, fish('blue')),
);
const rack = inTurn(
  together(rule([-140, -70], [-140, 130], 'orange', 9), rule([140, -70], [140, 130], 'orange', 9)),
  rule([-140, -50], [140, -50], 'white', 5),
  ...[-80, 0, 80].map((x) => at(x, 22, .62, fish('pink'), { turn: 90 })),
);
const sun = together(trail(ellipse(0, 0, 24, 24), 'yellow', 6), ...[0, 60, 120, 180, 240, 300].map((a) => { const r = a * Math.PI / 180; return rule([34 * Math.cos(r), 34 * Math.sin(r)], [48 * Math.cos(r), 48 * Math.sin(r)], 'yellow', 5); }));
const QUESTION = 'What is happening to the fish?';

lesson({
  boards: [
    { title: 'Fishery arts and its branches', lines: [
      ['Fishery arts gives people food and work.', during(.2, 1, at(640, 240, 1.3, fish('blue')))],
      ['It is about raising,', label('raising', 250, 440, 'green', 64)],
      ['catching,', label('catching', 640, 440, 'blue', 64)],
      ['and preparing fish and other water animals.', during(0, .4, label('preparing', 1030, 440, 'pink', 64))],
      ['To tell its three main branches apart, ask one question.', label('Ask one question:', 640, 570, 'white', 46)],
      ['What is happening to the fish?', label(QUESTION, 610, 650, 'yellow', 58)],
    ] },
    { title: QUESTION, lines: [
      ['Is someone feeding it, and caring for it?', at(230, 290, 1, pond)],
      ['That is fish culture.', label('fish culture', 230, 510, 'green', 50), during(.4, 1, label('raised', 230, 565, 'white', 42))],
      ['Is someone taking it from the wild?', at(640, 290, 1, hook)],
      ['That is fish capture.', label('fish capture', 640, 510, 'blue', 50), during(.4, 1, label('caught in the wild', 640, 565, 'white', 42))],
      ['Is someone preparing it, so that it lasts longer?', during(0, .8, at(1050, 300, 1, rack)), during(.8, 1, at(1150, 170, .8, sun))],
      ['That is fish processing.', label('fish processing', 1050, 510, 'pink', 50), during(.4, 1, label('made to last', 1040, 565, 'white', 42))],
    ] },
  ],
  turn: [
    ['Think of a fish that you have eaten.', during(0, .8, at(640, 250, 1.1, fish('orange')))],
    ['Was it raised,', label('Raised?', 270, 440, 'green', 60)],
    ['or was it caught in the wild?', label('Caught?', 640, 440, 'blue', 60)],
    ['Did someone prepare it to last?', label('Made to last?', 1010, 440, 'pink', 60)],
    ['Name the branches!', label('Name the branches!', 610, 600, 'yellow', 56)],
    1.5,
  ],
});
