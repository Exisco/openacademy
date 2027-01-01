// A pen for writing is what most children know, so A is often the first guess. The lesson explains both, and the exam doesn't ask about the hen's pen.
const hen = () => {
  sketch('M-14 58V96H4M18 56V96H36', '#d98a00', 8);
  inked('M40 -98C34 -128 54 -128 58 -110C62 -132 82 -126 78 -104Z', '#ff8a1f', 6); inked('M88 -86L118 -74L88 -64Z', '#ffc94d', 6);
  inked('M-70 -14C-110 -34 -122 -74 -104 -96C-84 -84 -60 -60 -36 -40C-6 -30 20 -44 34 -84C40 -112 86 -112 90 -78C94 -50 82 20 44 48C4 74 -62 58 -76 20C-80 8 -78 -4 -70 -14Z', '#e2574c');
  disc(68, -82, 6, INK); sketch('M-34 -2C-24 32 16 30 26 -4', INK, 6);
};
const biro = () => { inked('M-150 -20H70L128 0L70 20H-150Z', '#4aa8ea'); inked('M70 -20L128 0L70 20Z', '#ffe3bd'); inked('M-172 -20H-120V20H-172Z', '#0b4fd9'); sketch('M-120 -30H-40', INK, 8); };
const fenced = () => { for (let x = 0; x < 6; x++) inked(`M${x * 66 - 13} -46L${x * 66} -62L${x * 66 + 13} -46V54H${x * 66 - 13}Z`, '#e9c08f', 5); inked('M-24 -24H354V-8H-24ZM-24 22H354V38H-24Z', '#e9c08f', 5); };

puzzle({
  question: "Which is the hen's pen?",
  hint: 'The red hen had a pen. A, or B?',
  a: (p, color) => { placed(380, 112, 1, biro); if (p > .2) text('We write with it.', 375, 234, 46, color, 400); },
  b: (p, color) => { placed(370, 98, .92, hen); placed(210, 162, 1, fenced); if (p > .2) text('It has a fence.', 375, 262, 44, color, 400); },
  why: ['We write with this pen.', 'This pen is a small place with a fence.'],
  thinking: 'Two pens!',
  answer: 'B', reply: "It's B!",
  tip: 'One word can mean two things!', remember: 'pen and pen',
});
