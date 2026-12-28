// Pond A has more fish, so it is the first guess. But each fish there has more room. The squares are the same size in both ponds.
const fish = () => { inked('M-54 0L-98 -32C-88 -12 -88 12 -98 32Z', '#ffb31a', 12); inked('M-62 0C-36 -46 36 -44 66 0C36 44 -36 46 -62 0Z', '#ffb31a', 12); disc(36, -8, 9, INK); };
const SIDE = 84;
const pond = (x, y, wide, tall, each) => {
  for (let row = 0; row < tall; row++) for (let column = 0; column < wide; column++) {
    const left = x + column * SIDE, top = y + row * SIDE;
    g.fillStyle = '#bfe6fb'; g.fillRect(left, top, SIDE, SIDE); g.lineWidth = 4; g.strokeStyle = '#2b8fd0'; g.strokeRect(left, top, SIDE, SIDE);
    for (let i = 0; i < each; i++) placed(left + SIDE / 2 + 5, top + SIDE * (i + .5) / each, each > 1 ? .27 : .36, fish);
  }
};
const count = (words, p, color) => { if (p > .3) text(words, 375, 262, 40, color, 400); };

puzzle({
  question: 'Which is more crowded?',
  hint: 'Look at the room in each pond. A, or B?',
  a: (p) => { pond(207, 34, 4, 2, 1); count('1 fish in each square', p, RED); },
  b: (p) => { pond(291, 80, 2, 1, 3); count('3 fish in each square', p, GREEN); },
  why: ['A has more fish, but more room.', 'B has three fish in each square.'],
  thinking: 'Count a square',
  answer: 'B', reply: "It's B!",
  tip: 'In a crowded pond, the oxygen can run low!', remember: 'Fish need room!',
});
