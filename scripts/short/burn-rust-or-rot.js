// The torn paper looks more changed, so A is often the first guess. But its bits are still paper. Rust is a new material.
// No practice or exam question compares torn paper with rust.
const bits = () => [[215, 60, 12], [290, 110, -20], [262, 168, 30], [350, 54, 24], [372, 150, -8], [436, 92, 16], [470, 166, -26], [526, 62, -14], [548, 134, 20]].forEach(([x, y, turn]) => {
  g.save(); g.translate(x, y); g.rotate(turn * Math.PI / 180); inked('M-30 -20L8 -26L30 -6L20 22L-22 24Z', '#fff6d8', 5); g.restore();
});
const nail = () => { inked('M214 78H232V104H490L536 116L490 128H232V154H214Z', '#b5622c', 7); [[280, 112, 9], [340, 120, 7], [398, 110, 10], [450, 120, 7]].forEach(([x, y, r]) => disc(x, y, r, '#7a3a12')); [[300, 164], [352, 178], [420, 166]].forEach(([x, y]) => disc(x, y, 7, '#b5622c')); };
const thing = (draw, words, told) => (p, color) => { draw(); text(p > .2 ? told : words, 375, 256, 46, p > .2 ? color : INK, 410); };

puzzle({
  question: 'Which made a new material?',
  hint: 'One was torn to bits, and one got wet and turned brown.',
  a: thing(bits, 'torn paper', 'still paper'),
  b: thing(nail, 'an iron nail', 'now it has rust'),
  why: ['A looks very different, but every bit is still paper.', 'On B, iron turned into rust. Rust is a new material!'],
  thinking: 'What is it now?',
  answer: 'B', reply: "It's B!",
  tip: 'Iron can rust. That is a chemical property.', remember: 'Something new',
});
