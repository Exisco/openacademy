// A sounds friendly too, so it is often the first guess. But it only tells, and B also asks for the new child's name, as in the lesson.
// Leo and what he says are not in the lesson, its practice or its exam.
const boy = (shirt) => () => {
  inked('M-64 130C-64 78 -36 62 0 62C36 62 64 78 64 130Z', shirt);
  inked('M-54 -6C-54 -44 -30 -60 0 -60C30 -60 54 -44 54 -6C54 34 30 54 0 54C-30 54 -54 34 -54 -6Z', '#c98a5a');
  inked('M-56 -10C-62 -76 62 -76 56 -10C36 -20 14 -30 6 -42C-10 -26 -34 -16 -56 -10Z', '#3b2a20');
  disc(-20, 4, 6, INK); disc(20, 4, 6, INK); sketch('M-18 24Q0 42 18 24', INK, 7);
};
const speaks = (shirt, first, second) => (p, color) => {
  placed(214, 128, .86, boy(shirt));
  inked('M302 34H576V210H302V150L280 134L302 118Z', '#eef4ff', 6);
  if (p > 0) { g.globalAlpha *= .3 * p; card(310, 126, 258, 70, 16, color); g.globalAlpha /= .3 * p; }
  text(first, 439, 100, 46, INK, 244); text(second, 439, 178, 46, INK, 244);
};

puzzle({
  question: 'Which hello is better?',
  hint: 'Leo sees a new girl. A, or B?',
  a: speaks('#e2574c', 'Hi! I am Leo.', 'I run fast!'),
  b: speaks('#e2574c', 'Hi! I am Leo.', 'Your name?'),
  why: ['A tells only about Leo.', 'B asks for her name too!'],
  thinking: 'Who asks?',
  answer: 'B', reply: "It's B!",
  tip: 'Tell your name. Then ask for theirs!', remember: 'Ask their name',
});
