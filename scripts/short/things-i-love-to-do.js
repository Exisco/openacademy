// A medal looks like the thing that Nina loves, but she only does it well. An interest is what she likes, even while the tower still wobbles.
/** Nina, whose head is at 0, 0, 130 tall. `mouth` is a path, and the hands are where her arms end. */
const nina = (mouth, left, right) => () => {
  sketch('M-12 84V112M12 84V112', INK, 9); inked('M-22 30H22L32 88H-32Z', '#ff8fb8', 6);
  const arms = `M18 42L${right}M-18 42L${left}`;
  sketch(arms, INK, 14); sketch(arms, '#c98a5a', 8);
  disc(-30, 4, 13, INK); disc(30, 4, 13, INK);
  disc(0, 0, 31, INK); g.fillStyle = '#c98a5a'; g.beginPath(); g.ellipse(0, 6, 25, 23, 0, 0, 7); g.fill();
  disc(-9, 4, 3.5, INK); disc(9, 4, 3.5, INK); sketch(mouth, INK, 3.5);
};
const medal = () => { inked('M-16 -44L0 -8L16 -44Z', '#e2574c', 5); disc(0, 12, 25, INK); disc(0, 12, 20, '#ffd23e'); text('1', 0, 24, 32, INK); };
const tower = (tilt) => () => [['#7fb8ff', 0], ['#ffb31a', 9], ['#7ccf9a', -4], ['#ff8a1f', 12]].forEach(([color, x], i) => {
  g.save(); g.translate(x + tilt * i * i, -i * 40); g.rotate(tilt * i * .02); inked('M-24 -40H24V0H-24Z', color, 5); g.restore();
});

puzzle({
  question: "What is Nina's interest?",
  hint: 'Nina does both. A, or B?',
  a: (p) => {
    placed(290, 82, 1, nina('M-9 17H9', '-34 74', '34 74'));
    placed(450, 92, 1.5 + .12 * Math.sin(Math.PI * seg(p, .2, .7)), medal);
    text('I win races. Boring!', 375, 262, 40, INK, 400);
  },
  b: (p) => {
    placed(290, 82, 1, nina('M-10 13Q0 25 10 13', '-46 8', '46 8'));
    placed(450, 196, 1, tower(3 * Math.sin(3 * Math.PI * p)));
    text('It wobbles. Fun!', 375, 262, 40, p > .3 ? GREEN : INK, 400);
  },
  why: ['A is something she does well.', 'B is something she likes to do.'],
  thinking: 'What is fun?',
  answer: 'B', reply: "It's B!",
  tip: 'An interest is something you like, even while you are still learning!', remember: 'I like it!',
});
