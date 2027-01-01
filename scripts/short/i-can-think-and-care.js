// Doing it for the cousin looks like help, so A is often the first guess. But the cousin said, "Let me try!", so caring means to understand that.
const shoe = () => { inked('M222 56H306C322 92 372 104 440 112C500 120 528 140 528 172H222Z', '#ff9a3d', 8); inked('M214 172H536V194H214Z', '#fff', 7); sketch('M318 92L352 72M346 106L380 84M376 116L408 96', '#fff', 8); sketch('M352 72C330 34 300 46 330 74M352 72C376 34 404 50 372 74', INK, 7); };
const act = (words, told) => (p, color) => { shoe(); text(p > .2 ? told : words, 375, 258, 46, p > .2 ? color : INK, 410); };

puzzle({
  question: 'Which one shows care?',
  hint: 'Your cousin is learning to tie a shoe, and says, let me try!',
  a: act('tie it for them', 'they wanted to try'),
  b: act('wait and cheer', 'they feel proud'),
  why: ['A is quick, but your cousin wanted to try.', 'B gives your cousin time, and a chance to feel proud.'],
  thinking: 'How do they feel?',
  answer: 'B', reply: "It's B!",
  tip: 'To care, think about how the other person feels.', remember: 'Think, then care',
});
