// The story up to the moment when the moth flies closer. One idea: what a character says, does, thinks and feels are clues to why.
// What happens to the moth, and every reason, are left for the child to find, because the practice and the exam ask for them.
/** Coconut oil in a glass, with a flame on top. 0, 0 is the middle of the glass. */
const LIGHT_RAYS = [[-150, -110, -105, -98], [-118, -190, -84, -156], [0, -222, 0, -176], [118, -190, 84, -156], [150, -110, 105, -98]];
const oilLamp = together(
  during(0, .5, shape([[-64, -40], [64, -40], [48, 80], [-48, 80]], 'white')),
  during(.4, .7, shape([[-60, -8], [60, -8], [47, 74], [-47, 74]], 'yellow')),
  during(.6, .9, blob(along('M0 -142C10 -116 34 -96 32 -72C30 -50 14 -42 0 -42C-14 -42 -30 -50 -32 -72C-34 -96 -10 -116 0 -142'), 'orange', .7)),
  during(.8, 1, together(...LIGHT_RAYS.map(([a, b, c, d]) => rule([c, d], [a, b], 'yellow', 6)))),
);
/** A moth seen from the side, looking right, about 170 wide. */
const wing = [along('M14 2C10 -70 -60 -96 -78 -54C-86 -20 -30 4 14 2'), along('M-4 8C-34 8 -76 20 -70 48C-52 70 -10 42 0 14')];
const moth = (color) => inTurn(
  blob(ellipse(0, 10, 40, 12), color, .5),
  together(blob(ellipse(46, 4, 15, 15), color, .5), trail(ellipse(50, 0, 2, 3), 'white', 5)),
  together(...wing.map((points) => blob(points, color))),
  together(trail(along('M50 -10C54 -30 64 -38 76 -38'), color, 5), trail(along('M42 -11C42 -32 48 -44 58 -50'), color, 5)),
);
const young = moth('orange'), old = moth('blue');
const flying = (p) => at(230 + 440 * p * p * (3 - 2 * p), 330 - 26 * Math.sin(p * Math.PI * 3), 1.1, young)(1);
const book = together(shape([[-150, -70], [0, -40], [0, 130], [-150, 100]], 'green'), shape([[0, -40], [150, -70], [150, 100], [0, 130]], 'green'));

lesson({
  boards: [
    { title: 'The young moth and the lamp', lines: [
      ['This is Jose Rizahl, when he was a boy.', during(.1, 1, at(960, 300, 1.05, someone('blue', { hands: [[-62, 112], [62, 112]] }))), during(.6, 1, label('José Rizal', 960, 580, 'blue', 50))],
      ['One night, his mother read him a story,', during(0, .8, at(330, 270, 1.25, someone('pink', { hair: 'bun', hands: [[20, 118], [80, 118]] }))), during(.5, .9, at(394, 412, .5, book)), during(.6, 1, label('his mother', 330, 580, 'pink', 50))],
      ['by the light of a small lamp.', at(655, 440, .95, oilLamp)],
    ] },
    { title: 'His mother\'s story', lines: [
      ['A young moth saw a lamp.', during(0, .5, at(1000, 400, 1.35, oilLamp)), during(.4, 1, at(230, 330, 1.1, young))],
      ['"How beautiful the light is!" it said.', during(0, .8, label('How beautiful the light is!', 430, 200, 'orange', 48))],
      ['"Stay away from it," said an old moth.', during(.2, .8, at(150, 590, .9, old)), during(0, .5, from('Stay away from it.', 260, 570, 'blue', 48))],
      ['"That flame can burn you."', during(0, .8, from('That flame can burn you.', 260, 640, 'blue', 48))],
    ] },
    { title: 'Closer and closer', lines: [
      // One line, because the moth would be gone in the silence between two.
      ['But the young moth could think only of the light. It flew closer, and closer.', ready(at(1000, 400, 1.35, oilLamp)), flying],
    ] },
  ],
  turn: [
    ['Why do characters do what they do?', label('Why did they do it?', 640, 240, 'white', 56)],
    ['Look for clues in what they say,', during(.5, 1, label('say', 230, 370, 'orange', 64))],
    ['do,', label('do', 510, 370, 'blue', 64)],
    ['think,', label('think', 780, 370, 'green', 64)],
    ['and feel.', label('feel', 1050, 370, 'pink', 64)],
    ['Now read the story,', at(640, 520, .8, book)],
    ['and find out what happens next!', during(0, .7, label('Read the story!', 640, 680, 'yellow', 50))],
  ],
});
