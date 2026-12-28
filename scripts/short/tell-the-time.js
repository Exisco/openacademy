// The long hand is on 9 on both clocks, and the 1 is near the short hand on both. But "quarter to" comes before the hour.
// 12:45 is not a clock in the lesson, its practice or its exam.
const tip = (long, turn) => `${375 + long * Math.sin(turn * 2 * Math.PI)} ${142 - long * Math.cos(turn * 2 * Math.PI)}`;
const clock = (hour, p, color) => {
  g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = '#fff8e0'; g.beginPath(); g.arc(375, 142, 124, 0, 7); g.fill(); g.stroke();
  // The ring around the 1 shows which side of it the short hand is on.
  if (p > 0) { g.globalAlpha *= p; const [x, y] = tip(101, 1 / 12).split(' '); disc(Number(x), Number(y), 22, '#ffd23e'); g.globalAlpha /= p; }
  for (let n = 1; n <= 12; n++) { const [x, y] = tip(101, n / 12).split(' '); text(String(n), Number(x), Number(y) + 11, 32, INK); }
  sketch(`M375 142L${tip(82, .75)}`, INK, 8);
  sketch(`M375 142L${tip(58, (hour + .75) / 12)}`, p > .3 ? color : INK, 15);
  disc(375, 142, 10, INK);
};

puzzle({
  question: 'Which is quarter to 1?',
  hint: 'Look at the short hand. A, or B?',
  a: (p) => clock(1, p, RED),
  b: (p) => clock(12, p, GREEN),
  why: ["A is past one o'clock.", "B is almost one o'clock."],
  thinking: 'Before 1!',
  answer: 'B', reply: "It's B!",
  tip: 'Quarter to one means fifteen minutes before one!', remember: '15 minutes to go',
});
