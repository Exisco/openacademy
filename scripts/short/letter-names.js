// Giraffe starts with the same sound as jar, so A is often the first guess. The two words are not in the lesson, its practice or its exam.
const giraffe = () => {
  inked('M-30 120L-22 -30C-22 -50 14 -50 16 -30L34 120Z', '#ffc94d');
  inked('M-24 -92L-28 -122M4 -92L8 -122', '#ffc94d'); disc(-28, -124, 8, '#8a5a2b'); disc(8, -124, 8, '#8a5a2b');
  inked('M-34 -84C-70 -100 -70 -70 -34 -66M14 -84C50 -100 50 -70 14 -66', '#ffc94d', 6);
  inked('M-38 -78C-36 -104 16 -104 18 -78L10 -24C6 0 -26 0 -30 -24Z', '#ffe08a');
  disc(-24, -66, 6, INK); disc(4, -66, 6, INK); disc(-16, -22, 3, INK); disc(-4, -22, 3, INK);
  [[-8, 30, 9], [14, 58, 10], [-12, 78, 11], [16, 100, 9]].forEach(([x, y, r]) => disc(x, y, r, '#b8742f'));
};
const jar = () => { inked('M-52 -56C-74 -40 -74 -20 -74 0V74Q-74 96 -52 96H52Q74 96 74 74V0C74 -20 74 -40 52 -56Z', '#d5ecff'); inked('M-68 8H68V72Q68 90 50 90H-50Q-68 90 -68 72Z', '#e2574c', 4); inked('M-60 -90H60V-56H-60Z', '#8a5a2b'); };
const word = (first, rest) => (p, color) => {
  if (p < .3) return;
  g.font = '64px Short';
  const a = g.measureText(first).width, b = g.measureText(rest).width, x = 460 - (a + b) / 2;
  g.textAlign = 'left'; g.fillStyle = color; g.fillText(first, x, 168); g.fillStyle = INK; g.fillText(rest, x + a, 168);
};

puzzle({
  question: 'Which has the letter J?',
  hint: 'Giraffe, or jar? Think of the first letter!',
  a: (p, color) => { placed(258, 142, .98, giraffe); word('g', 'iraffe')(p, color); },
  b: (p, color) => { placed(258, 142, 1.05, jar); word('j', 'ar')(p, color); },
  why: ['Giraffe starts with the letter G!', 'Jar starts with the letter J.'],
  thinking: 'Same sound!',
  answer: 'B', reply: "It's B!",
  tip: 'In giraffe, G sounds like J. But its name is G!', remember: '"jee" and "jay"',
});
