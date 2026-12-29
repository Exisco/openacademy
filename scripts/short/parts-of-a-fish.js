// Many people point to the middle of the body, so A is often the first guess. The practice and the exam don't ask where the heart is.
const fish = () => {
  inked('M118 -8L188 -62C172 -20 172 24 188 66L118 18Z', '#7fb8ff');
  inked('M-40 -66C-20 -104 50 -104 84 -56Z', '#7fb8ff');
  inked('M-190 6C-150 -58 -70 -78 10 -70C70 -62 104 -26 126 -10V22C104 40 70 74 10 80C-70 88 -150 62 -190 6Z', '#b9dcff');
  sketch('M-96 -58C-66 -20 -66 36 -96 68', INK, 6); disc(-140, -12, 9, INK); sketch('M-188 8C-176 16 -166 16 -156 12', INK, 6);
};
const heart = 'M0 24C-44 -6 -24 -36 0 -16C24 -36 44 -6 0 24Z';
const place = (x, y) => (p) => {
  placed(382, 140, 1.02, fish);
  placed(382 + x, 140 + y, 1.02 + .3 * Math.sin(Math.PI * seg(p, .1, .7)), () => inked(heart, '#e2574c', 6));
};

puzzle({
  question: "Where is a fish's heart?",
  hint: 'Look at the red heart. A, or B?',
  a: place(16, 24),
  b: place(-56, 46),
  why: ['A is too far back, near the stomach.', 'The heart is just behind and below the gills.'],
  thinking: 'Find the gills',
  answer: 'B', reply: "It's B.",
  tip: 'To find the heart, look behind and below the gills.', remember: 'Near the gills',
});
