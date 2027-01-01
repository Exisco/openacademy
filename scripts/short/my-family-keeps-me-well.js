// Once through the song feels long enough, so A is often the first guess. The practice and the exam don't ask how many times to sing.
const NOTE = 'M0 40V-34L34 -44V28';
const hands = (n) => (p, color) => {
  // Two open hands with soap, and one note for each time that the song is sung.
  for (const flip of [false, true]) placed(flip ? 292 : 212, 128, .92, () => {
    const fingers = 'M-26 0L-34 -58M-8 -6L-10 -74M10 -6L14 -70M26 2L36 -50M30 34L58 10';
    sketch(fingers, INK, 27); inked('M-36 0C-36 -20 36 -20 36 0V34C36 62 -36 62 -36 34Z', '#c98a5a', 14); sketch(fingers, '#c98a5a', 15); disc(0, 18, 34, '#c98a5a');
  }, flip);
  [[214, 158, 17], [252, 172, 23], [292, 160, 18], [336, 60, 12], [170, 66, 11]].forEach(([x, y, r]) => { disc(x, y, r, INK); disc(x, y, r - 5, '#dff1ff'); });
  for (let i = 0; i < n; i++) placed(n === 1 ? 460 : 410 + i * 104, 96, 1.15, () => { sketch(NOTE, color, 9); g.fillStyle = color; for (const [x, y] of [[-11, 42], [23, 30]]) { g.beginPath(); g.ellipse(x, y, 14, 10, -.3, 0, 7); g.fill(); } });
  if (p > 0) text(n === 1 ? '10 seconds' : '20 seconds', 375, 248, 56, color, 400);
  else text(n === 1 ? '1 time' : '2 times', 375, 248, 56, INK, 400);
};

puzzle({
  question: 'How long should Nico wash?',
  hint: 'He washes his hands and sings Happy Birthday. One time, or two times?',
  a: hands(1),
  b: hands(2),
  why: ['One time is only about ten seconds.', 'Two times is about twenty seconds!'],
  thinking: 'Count to 20!',
  answer: 'B', reply: "It's B!",
  tip: 'Lola says, wash with soap for twenty seconds!', remember: '20 seconds',
});
