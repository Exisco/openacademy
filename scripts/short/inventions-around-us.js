// Lightning is electric and exciting, so it is the first guess. But nobody made it, and people did make the plain wheel.
puzzle({
  question: 'Which is an invention?',
  hint: 'Lightning, or a wheel? A, or B?',
  a: (p) => {
    placed(375, 142, 1 + .06 * Math.sin(Math.PI * seg(p, .2, .7)), () => {
      inked('M-6 -14L-44 52H-10L-30 116L46 28H10L36 -14Z', '#ffd23e');
      inked('M-96 -4C-140 -8 -138 -66 -92 -66C-84 -118 -8 -122 8 -84C44 -108 92 -84 86 -48C126 -42 122 2 84 -2Z', '#aebbd3');
    });
  },
  b: (p) => {
    g.save(); g.translate(375, 142); g.rotate(seg(p, .2, .8) * Math.PI / 2);
    disc(0, 0, 118, INK); disc(0, 0, 110, '#a9643a'); disc(0, 0, 88, INK); disc(0, 0, 81, '#fff');
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 4); inked('M-7 -84H7V84H-7Z', '#a9643a', 5); g.restore(); }
    disc(0, 0, 25, INK); disc(0, 0, 18, '#ffb31a'); g.restore();
  },
  why: ['Lightning is part of nature.', 'People made the wheel, to move heavy things.'],
  thinking: 'Who made it?',
  answer: 'B', reply: "It's B!",
  tip: 'People make inventions to solve problems!', remember: 'People made it!',
});
