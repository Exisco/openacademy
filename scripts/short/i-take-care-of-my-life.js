// Videos feel like a break, so A is often the first guess. The lesson says that resting from screens takes care of the mind.
// The exam asks about the body and feelings after sitting, and about a book, not about this.
const phone = () => { inked('M268 30H482Q500 30 500 48V180Q500 198 482 198H268Q250 198 250 180V48Q250 30 268 30Z', '#0c1b33'); inked('M276 52H474V176H276Z', '#9fd4ff', 4); inked('M352 84L414 114L352 144Z', '#fff', 6); };
const tree = () => { inked('M360 130H392V200H360Z', '#a8713f'); inked('M376 20C430 10 470 46 452 84C486 120 440 156 400 142C380 160 352 158 340 142C292 152 262 114 298 82C286 44 330 12 376 20Z', '#8fd06a'); sketch('M200 202H560', '#1c8a4a', 9); disc(484, 156, 16, INK); disc(484, 156, 11, '#ffe0bd'); sketch('M484 172V196H518', '#c2185b', 11); };
const act = (draw, words, told) => (p, color) => { draw(); text(p > .2 ? told : words, 375, 262, 46, p > .2 ? color : INK, 410); };

puzzle({
  question: 'Which one rests your mind?',
  hint: 'You studied on a computer for an hour. Now you take a break.',
  a: act(phone, 'watch videos', 'one more screen'),
  b: act(tree, 'sit under a tree', 'a rest from screens'),
  why: ['Videos are fun, but they are one more screen.', 'Under a tree, your mind gets a real rest from screens.'],
  thinking: 'A real break?',
  answer: 'B', reply: "It's B.",
  tip: 'Resting from screens is one way to take care of your mind.', remember: 'Rest from screens',
});
