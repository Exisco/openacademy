// Two umbrellas for two friends against one umbrella for two. Everyone has one in A, so it looks fair, but only B shares. The lesson and its exam have no umbrellas.
const PINK = '#d6347b', YELLOW = '#ffb31a', SKIN = '#c98a5a';
const line = (color, width, ...points) => { g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color; g.beginPath(); points.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); };
/** A child whose head is at x and y, 112 tall. `hand` is where the raised arm ends. */
function child(x, y, color, bunches, hand) {
  line(INK, 9, [x - 11, y + 72], [x - 11, y + 92]); line(INK, 9, [x + 11, y + 72], [x + 11, y + 92]);
  if (bunches) { disc(x - 30, y - 4, 12, INK); disc(x + 30, y - 4, 12, INK); }
  g.fillStyle = color; g.beginPath(); g.moveTo(x - 14, y + 20); g.lineTo(x + 14, y + 20); g.lineTo(x + (bunches ? 32 : 23), y + 76); g.lineTo(x - (bunches ? 32 : 23), y + 76); g.fill();
  line(SKIN, 9, [x + Math.sign(hand[0] - x) * 14, y + 34], hand);
  disc(x, y, 26, INK); g.fillStyle = SKIN; g.beginPath(); g.ellipse(x, y + 5, 22, 20, 0, 0, 7); g.fill();
  disc(x - 8, y + 3, 3, INK); disc(x + 8, y + 3, 3, INK);
  g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.arc(x, y + 8, 8, .3, Math.PI - .3); g.stroke();
}
/** An open umbrella. x and y are the middle of its edge. */
function umbrella(x, y, wide, high, handle, color, p) {
  line(INK, 6, [x, y - high - 8], [x, handle]);
  g.beginPath(); g.ellipse(x, y, wide, high, 0, Math.PI, 0); g.closePath(); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  if (p > 0) text('1', x, y - high * .22, 56 * pop(p), INK);
}

puzzle({
  question: 'Who is sharing?',
  hint: 'Look at the umbrellas. A, or B?',
  a: (p) => {
    umbrella(290, 116, 88, 66, 216, YELLOW, seg(p, .2, .5)); child(262, 162, PINK, true, [290, 204]);
    umbrella(490, 116, 88, 66, 216, YELLOW, seg(p, .5, .8)); child(518, 162, BLUE, false, [490, 204]);
  },
  b: (p) => {
    umbrella(390, 116, 160, 76, 216, YELLOW, seg(p, .2, .5)); child(330, 162, PINK, true, [390, 206]); child(450, 162, BLUE, false, [390, 206]);
  },
  why: ['In A, each friend has one.', 'In B, two friends use one.'],
  thinking: 'Look closely!',
  answer: 'B', reply: "It's B!",
  tip: 'We can share a thing by using it together!', remember: 'Use it together!',
});
