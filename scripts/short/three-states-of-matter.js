// The white cloud looks like a gas, so A is often the first guess. But it is made of tiny drops of liquid water, and water vapor can't be seen.
// The lesson says so in its note for parents. No practice or exam question asks about the cloud.
const pot = () => { inked('M262 128H488V190Q488 210 468 210H282Q262 210 262 190Z', '#8a93a8'); sketch('M262 150H232M488 150H518', INK, 14); inked('M300 112C268 112 264 72 298 70C296 34 346 24 362 48C384 20 432 32 430 64C470 62 476 108 444 112Z', '#eef3fb', 6); };
const breeze = () => { sketch('M190 86H430C486 86 486 26 440 30C414 32 412 62 434 64', '#0b4fd9', 11); sketch('M214 126H510C566 126 566 190 520 186C496 184 496 156 516 154', '#0b4fd9', 11); sketch('M196 166H400C440 166 440 212 408 208', '#0b4fd9', 11); for (const [x, y, turn] of [[300, 56, -20], [470, 104, 15], [300, 196, 10]]) { g.save(); g.translate(x, y); g.rotate(turn * Math.PI / 180); inked('M-24 0C-10 -18 12 -18 26 0C12 16 -10 16 -24 0Z', '#8fc15a', 5); g.restore(); } };
const thing = (draw, words, told) => (p, color) => { draw(); text(p > .2 ? told : words, 375, 262, 46, p > .2 ? color : INK, 410); };

puzzle({
  question: 'Which one is a gas?',
  hint: 'The white cloud above hot soup, or the wind?',
  a: thing(pot, 'the white cloud', 'tiny drops of water'),
  b: thing(breeze, 'the wind', 'moving air'),
  why: ['You can see the cloud, because it is tiny drops of liquid water.', 'Wind is moving air, and air is a gas.'],
  thinking: 'Can you see it?',
  answer: 'B', reply: "It's B.",
  tip: "Most gases can't be seen, but they are matter too.", remember: 'Air is a gas',
});
