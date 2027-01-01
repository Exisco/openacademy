// One idea: words that rhyme end with the same sound, so listen to the end.
// None of these pairs is in the practice or the exam.
const oval = (x, y, rx, ry, a = 0, b = 360, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
  const r = (a + (b - a) * i / n) * Math.PI / 180;
  return [x + rx * Math.cos(r), y + ry * Math.sin(r)];
});
const trace = (points, color = 'white', width = 7) => (p) => stroke(points, p, { color: C[color], width });
const filled = (points, color, much = .3) => (p) => { tint(points, color, much * seg(p, .7, 1)); trace(points, color)(seg(p, 0, .8)); };

/** A car with its middle at x and y, 320 wide. */
const car = (x, y) => {
  const at = (points) => points.map(([dx, dy]) => [x + dx, y + dy]);
  const wheel = (dx) => oval(x + dx, y + 50, 27, 27);
  return inTurn(
    filled([...at([[-160, 50], [-160, -8], [-98, -20], [-58, -80], [48, -80], [96, -20], [160, -2], [160, 50]]),
      ...oval(x + 86, y + 50, 38, 38, 0, -180, 16), ...oval(x - 86, y + 50, 38, 38, 0, -180, 16), [x - 160, y + 50]], 'blue'),
    (p) => { trace(at([[-72, -22], [-46, -62], [-12, -62], [-12, -22], [-72, -22]]), 'white', 5)(p); trace(at([[8, -22], [8, -62], [40, -62], [70, -22], [8, -22]]), 'white', 5)(p); },
    (p) => { trace(wheel(-86))(p); trace(wheel(86))(p); },
  );
};
/** A star with five points. */
const star = (x, y) => filled(Array.from({ length: 11 }, (_, i) => {
  const r = i % 2 ? 46 : 112, a = (i * 36 - 90) * Math.PI / 180;
  return [x + r * Math.cos(a), y + 12 + r * Math.sin(a)];
}), 'yellow', .4);
/** A round cake with icing and one candle, 230 wide. */
const cake = (x, y) => {
  const drips = [0, 1, 2, 3].flatMap((i) => oval(x + 86 - i * 57.5, y - 12, 28.7, 26, 0, 180, 12));
  return inTurn(
    filled([[x - 115, y - 12], [x - 115, y + 82], ...oval(x, y + 82, 115, 20, 180, 0, 20), [x + 115, y - 12], ...drips], 'orange'),
    filled([...oval(x, y - 12, 115, 24, 180, 360, 20), ...drips], 'pink', .5),
    (p) => { trace([[x, y - 36], [x, y - 84]], 'white', 12)(seg(p, 0, .6)); filled(oval(x, y - 108, 8, 15), 'yellow', .8)(seg(p, .5, 1)); },
  );
};
/** A snake that looks to the right, 300 wide. */
const snake = (x, y) => {
  const body = Array.from({ length: 61 }, (_, i) => [x - 150 + i * 3.7, y + 40 + 38 * Math.sin(i / 60 * Math.PI * 3.5) * Math.min(1, i / 12)]);
  const [nx, ny] = body.at(-1);
  return inTurn(
    trace(body, 'green', 30),
    (p) => { trace([[nx, ny], [nx + 10, ny - 40], [nx + 26, ny - 62]], 'green', 30)(seg(p, 0, .5)); filled(oval(nx + 42, ny - 72, 38, 27), 'green', 1)(seg(p, .4, 1)); },
    (p) => { trace(oval(nx + 50, ny - 82, 4, 4, 0, 360, 10), 'white', 8)(p); trace([[nx + 84, ny - 68], [nx + 104, ny - 68], [nx + 116, ny - 78]], 'red', 5)(p); trace([[nx + 104, ny - 68], [nx + 116, ny - 58]], 'red', 5)(p); },
  );
};

/** Text in parts, centered on x. `ink` has one ink for each part, and under(i) draws a line below part i. */
const words = (list, x, y, size) => ({
  ink: parts(list, x, y, size),
  under: (i, color) => (p) => {
    g.save(); g.font = `bold ${size}px ${FONT}`;
    const wide = list.map(([part]) => g.measureText(part).width); g.restore();
    const start = x - wide.reduce((a, b) => a + b, 0) / 2 + wide.slice(0, i).reduce((a, b) => a + b, 0);
    rule([start + 3, y + 22], [start + wide[i] - 3, y + 22], color)(p);
  },
});

const LEFT = 340, RIGHT = 900, PICTURE = 270, WORD = 490;
const carWord = words([['c', 'white'], ['ar', 'orange']], LEFT, WORD, 110), starWord = words([['st', 'white'], ['ar', 'orange']], RIGHT, WORD, 110);
const carAgain = words([['c', 'green'], ['ar', 'orange']], LEFT, WORD, 110), cakeWord = words([['c', 'green'], ['ake', 'pink']], RIGHT, WORD, 110);
const first = words([['I made a little c', 'white'], ['ake', 'pink']], 640, 510, 64), second = words([['and gave it to the ', 'white'], ['sn', 'white'], ['ake', 'pink']], 640, 610, 64);

lesson({
  boards: [
    { title: 'Words that rhyme', lines: [
      ['Say this word out loud.', during(.2, 1, car(LEFT, PICTURE))],
      ['Car.', ...carWord.ink],
      ['Now say this one.', star(RIGHT, PICTURE)],
      ['Star.', ...starWord.ink],
      ['Listen to the end of each word.'],
      ['Car. Star.', during(0, .4, carWord.under(1, 'orange')), during(.5, .9, starWord.under(1, 'orange'))],
      ['They end with the same sound!', during(.3, 1, label('the same ending sound', 640, 620, 'orange', 52))],
      ['Car and star rhyme.'],
    ] },
    { title: 'Listen to the end', lines: [
      ['Now say car, and cake.', during(0, .45, car(LEFT, PICTURE), ...carAgain.ink), during(.5, 1, cake(RIGHT, PICTURE), ...cakeWord.ink)],
      ['They start the same way,', carAgain.under(0, 'green'), cakeWord.under(0, 'green')],
      ['but they do not end the same way.', during(.3, .6, carAgain.under(1, 'orange')), during(.6, .9, cakeWord.under(1, 'pink'))],
      ['Car and cake do not rhyme.', during(.3, 1, label('They do not rhyme.', 640, 620, 'white', 52))],
    ] },
  ],
  turn: [
    ['Help me finish this rhyme.'],
    ['I made a little cake,', during(0, .8, cake(400, 310)), inTurn(...first.ink)],
    ['and gave it to the...', during(0, .8, snake(880, 300)), during(0, .7, second.ink[0]), during(.7, 1, second.under(1, 'yellow'), second.under(2, 'yellow'))],
    3,
    ['Snake!', ...second.ink.slice(1)],
    ['Cake and snake rhyme.', during(0, .4, first.under(1, 'yellow'))],
    ['They end with the same sound.'],
  ],
});
