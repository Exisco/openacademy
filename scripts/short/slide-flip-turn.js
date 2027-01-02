// Both images are upside down, so a half turn is easily taken for a flip. In A, left and right changed too.
// No practice or exam question uses a flag, and those show their shapes on a grid.
const flag = (color) => () => { sketch('M0 78V-78', INK, 11); inked('M0 -78L92 -48L0 -18Z', color, 7); };
const pair = (draw, told) => (p, color) => {
  placed(215, 110, 1, flag('#8fd0ff'));
  sketch('M334 110H398M382 94L398 110L382 126', INK, 8);
  draw();
  if (p > .2) text(told, 375, 262, 46, color, 410);
};

puzzle({
  question: 'Which one is a flip?',
  hint: 'Both flags end upside down. A, or B?',
  a: pair(() => { g.save(); g.translate(536, 110); g.rotate(Math.PI); flag('#ffb900')(); g.restore(); }, 'a half turn'),
  b: pair(() => { g.save(); g.translate(446, 110); g.scale(1, -1); flag('#ffb900')(); g.restore(); }, 'flipped top to bottom'),
  why: ['In A, the flag also points the other way. That is a half turn.', 'In B, only top and bottom changed places. That is a flip.'],
  thinking: 'Left or right?',
  answer: 'B', reply: "It's B.",
  tip: 'A flip reverses a shape. A turn does not.', remember: 'Flips reverse',
});
