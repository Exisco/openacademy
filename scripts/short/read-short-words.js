// The two words have the same three letters, so a child who starts at the wrong side picks A. They are not in the lesson, its practice or its exam.
const mug = () => { sketch('M52 -30C104 -40 104 44 50 34', INK, 24); sketch('M52 -30C104 -40 104 44 50 34', '#4aa8ea', 11); inked('M-60 -62H56V46Q56 66 36 66H-40Q-60 66 -60 46Z', '#4aa8ea'); };
const gum = () => { inked('M-84 -34H84V38H-84Z', '#ff8fb8'); inked('M-84 -34H-48V38H-84Z', '#fff'); sketch('M48 -34V38', INK, 5); inked('M-30 -62H40V-34H-30Z', '#ffd9e6', 5); };
const read = (word, draw) => (p, color) => { text(word, 285, 172, 108, p > 0 ? color : INK, 210); if (p > .2) placed(495, 140, .8, draw); };

puzzle({
  question: 'Which word is mug?',
  hint: 'They have the same letters! A, or B?',
  a: read('gum', gum),
  b: read('mug', mug),
  why: ['A starts with g. It is gum!', 'B starts with m. It is mug!'],
  thinking: 'Start left!',
  answer: 'B', reply: "It's B!",
  tip: 'Start at the left, and look at all three letters!', remember: 'Left to right',
});
