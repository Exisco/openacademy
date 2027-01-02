// B has the word I, so it is often the first guess. But Leo says it inside quotation marks. In A, "our" shows that the narrator is in the story.
// Neither sentence is in the lesson, its practice or its exam.
const page = (first, second, told, mark) => (p, color) => {
  inked('M180 22H570V198H180Z', '#fff8e2', 6);
  if (p > .2 && mark) card(...mark, 10, '#ffe066');
  text(first, 375, 94, 60, INK, 360); text(second, 375, 168, 60, INK, 360);
  if (p > .2) text(told, 375, 258, 46, color, 410);
};

puzzle({
  question: 'Which is first person?',
  hint: 'Find the story where the narrator is in it.',
  a: page('Leo waved', 'at our boat.', 'our: the narrator'),
  b: page('“I see land!”', 'said Leo.', 'I: only Leo is talking'),
  why: ['In A, the narrator says our, so the narrator is in the story.', 'In B, I is inside quotation marks. Leo is talking.'],
  thinking: 'Who tells it?',
  answer: 'A', reply: "It's A!",
  tip: 'Cover the talking first. Then look for clue words.', remember: 'Cover the talking',
});
