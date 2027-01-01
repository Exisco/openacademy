// Lola is older, so the formal note is often the first guess. But she is family, and the lesson says that informal words can still show respect.
// "po" is only shown, because the voice speaks English.
const note = (first, second, told) => (p, color) => {
  text(first, 375, 92, 62, INK, 400); text(second, 375, 166, 54, INK, 410);
  if (p > .2) text(told, 375, 250, 46, color, 410);
};

puzzle({
  question: 'Which note fits Lola?',
  hint: 'Your grandmother lives far away, and you miss her. A, or B?',
  a: note('Dear Madam,', 'I wish you good health.', 'like an office letter'),
  b: note('Hi, Lola!', 'How are you po?', 'warm, with respect'),
  why: ['A sounds like an office letter, but Lola is family.', 'B sounds warm, and it still shows respect.'],
  thinking: 'She is family!',
  answer: 'B', reply: "It's B!",
  tip: 'Friendly words can be respectful too.', remember: 'Warm and polite',
});
