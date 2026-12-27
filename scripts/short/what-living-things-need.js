// A boat on the sea against a bird in a tree. The boat has water all around it, so it is the first guess, but only a living thing needs water to live.
const DROP = new Path2D('M0-44C10-22 32-6 32 16a32 32 0 0 1-64 0C-32-6-10-22 0-44z');
const fill = (color, path) => { g.fillStyle = color; g.fill(path); g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(path); };
const curve = (color, width, path) => { g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color; g.stroke(new Path2D(path)); };
/** Draws at x and y, growing from nothing. */
const grown = (x, y, p, draw) => { if (p <= 0) return; g.save(); g.translate(x, y); g.scale(pop(p), pop(p)); draw(); g.restore(); };

puzzle({
  question: 'Who needs water?',
  hint: 'Who needs it to live? The boat, or the bird?',
  a: (p) => {
    fill('#ffb31a', new Path2D('M372 28V158H268C290 100 330 60 372 28z'));
    fill('#fff', new Path2D('M390 48C430 80 452 116 460 158H390z'));
    fill('#c8102e', new Path2D('M248 176H498C490 214 466 236 440 236H306C280 236 256 214 248 176z'));
    curve(INK, 8, 'M381 20V176');
    g.fillStyle = '#4aa8ea'; g.fill(new Path2D('M170 226q26-24 52 0t52 0 52 0 52 0 52 0 52 0 52 0 52 0V262H170z'));
    grown(100, 206, seg(p, .4, .7), () => curve(RED, 14, 'M-28-28L28 28M28-28L-28 28'));
  },
  b: (p) => {
    curve('#8a5a2b', 16, 'M180 236Q380 214 580 226'); curve('#8a5a2b', 10, 'M500 222Q530 190 556 176');
    fill('#2fa866', new Path2D('M556 176C536 150 548 120 576 108 590 136 584 160 556 176z'));
    fill('#2fa866', new Path2D('M232 230C206 214 178 216 164 236 186 256 212 252 232 230z'));
    curve(INK, 7, 'M362 200V222M392 200V222');
    fill('#a9643a', new Path2D('M432 84C420 40 352 40 344 92 336 126 300 140 236 168 262 178 282 180 300 178 330 214 410 214 432 164 442 138 440 112 432 84z'));
    fill('#7a4526', new Path2D('M316 146C344 126 380 130 392 150 376 178 338 182 316 146z'));
    fill('#ffb31a', new Path2D('M432 78L470 94 434 106z'));
    disc(400, 82, 8, INK);
    grown(100, 206, seg(p, .4, .7), () => fill('#4aa8ea', DROP));
  },
  why: ['A boat is not a living thing.', 'A bird is, so it must drink.'],
  thinking: 'Is it living?',
  answer: 'B', reply: "It's B!",
  tip: 'Living things need air, water, food and shelter!', remember: 'The bird drinks!',
});
