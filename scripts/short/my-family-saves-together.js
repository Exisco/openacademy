// "SALE" makes a new chair look like a way to save, so A is often the first guess. Papa's chair is in the lesson's story, and no exam question asks about it.
const chair = (color) => { inked('M-58 -100H-34V96H-58Z', color); inked('M50 6H74V96H50Z', color); inked('M-34 -92H40V-50H-34Z', color); inked('M-58 -4H82V22H-58Z', color); };
const fresh = () => { placed(290, 118, 1.05, () => chair('#ffc94d')); placed(480, 108, 1, () => { inked('M-84 0L-52 -40H84V40H-52Z', '#ff8fb8'); disc(-50, 0, 8, INK); text('SALE!', 18, 18, 52, INK, 120); }); };
const mended = () => {
  placed(290, 118, 1.05, () => { chair('#c99767'); inked('M44 44H80V70H44Z', '#fff', 5); sketch('M52 57H72', INK, 5); });
  placed(490, 118, 1, () => { inked('M-12 -30H12V88H-12Z', '#e9c08f'); inked('M-62 -66H44L66 -48V-26H-62Z', '#9aa7b8'); });
};
const way = (draw, words, told) => (p, color) => { draw(); text(p > .2 ? told : words, 375, 268, 46, p > .2 ? color : INK, 400); };

puzzle({
  question: 'Which is thrifty?',
  hint: "Papa's chair is broken. Buy a new one on sale, or mend it?",
  a: way(fresh, 'buy a new one', 'still costs money'),
  b: way(mended, 'mend it', 'good to use again'),
  why: ['On sale, a new chair still costs money.', 'Papa can mend the old one, and use it again!'],
  thinking: 'Need a new one?',
  answer: 'B', reply: "It's B!",
  tip: 'Being thrifty also means taking good care of things!', remember: 'Mend and reuse',
});
