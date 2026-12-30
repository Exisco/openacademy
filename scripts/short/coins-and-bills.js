// Four coins look like more than one, so A is often the first guess. The lesson, its practice and its exam don't count coins together.
const coin = (number, color) => () => { disc(0, 0, 56, INK); disc(0, 0, 49, color); disc(0, 0, 40, '#fff6d6'); text(number, 0, 22, 62, INK); };
const pesos = (words, p, color) => { if (p > .3) text(words, 375, 252, 50, color, 400); };

puzzle({
  question: 'Which is more money?',
  hint: 'Four coins, or one coin?',
  a: (p, color) => { [207, 319, 431, 543].forEach((x, i) => placed(x, 120, .88 + .12 * Math.sin(Math.PI * seg(p, .1 + i * .18, .3 + i * .18)), coin('1', '#c9d2dc'))); pesos('4 pesos', p, color); },
  b: (p, color) => { placed(375, 116, 1.25, coin('5', '#ffd23e')); pesos('5 pesos', p, color); },
  why: ['One, two, three, four. A is four pesos.', 'B is five pesos!'],
  thinking: 'Look closely!',
  answer: 'B', reply: "It's B!",
  tip: 'Look at the number on each coin!', remember: 'See the number',
});
