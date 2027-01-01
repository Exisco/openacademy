// 1315 - 1250 is 65, and 1435 - 1405 is 30, so anyone who subtracts the times like ordinary numbers picks B. But A is only 25 minutes.
// Neither wait is in the lesson, its practice or its exam.
const wait = (start, end, told) => (p, color) => {
  for (const [x, words] of [[262, start], [488, end]]) { card(x - 86, 48, 172, 104, 20, '#0c1b33'); text(words, x, 122, 62, '#7dffb0', 150); }
  sketch('M358 100H390M380 88L392 100L380 112', INK, 8);
  text(p > .2 ? told : 'from, to', 375, 236, 50, p > .2 ? color : INK, 410);
};

puzzle({
  question: 'Which wait is shorter?',
  hint: 'Each card has the start and the end of a wait.',
  a: wait('12:50', '13:15', '10 + 15 = 25 minutes'),
  b: wait('14:05', '14:35', '30 minutes'),
  why: ['A is ten minutes to thirteen o\'clock, and fifteen more.', 'B stays in the same hour, and takes thirty minutes.'],
  thinking: 'Jump to 13:00',
  answer: 'A', reply: "It's A.",
  tip: 'An hour has sixty minutes, so jump to the full hour first.', remember: '60, not 100',
});
