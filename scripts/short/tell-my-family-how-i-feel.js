// Both start with "I feel", and A says what someone did, so B can look kinder at first. But B calls the person mean and names no feeling.
const bubble = (first, second, told) => (p, color) => {
  inked('M196 22H554Q576 22 576 44V160Q576 182 554 182H270L226 214L232 182H196Q174 182 174 160V44Q174 22 196 22Z', '#f2f6ff', 6);
  text(first, 375, 90, 56, INK, 370); text(second, 375, 152, 56, INK, 370);
  if (p > .2) text(told, 400, 256, 46, color, 340);
};

puzzle({
  question: 'Which one tells a feeling?',
  hint: 'Both start with, I feel. Read to the end!',
  a: bubble('I feel hurt when', 'you laugh at me.', 'feeling: hurt'),
  b: bubble('I feel that', 'you are mean.', 'this is blaming'),
  why: ['In A, the feeling is hurt. It also says when.', 'B has no feeling. It blames, and calls someone mean.'],
  thinking: 'Find the feeling',
  answer: 'A', reply: "It's A!",
  tip: 'Name your own feeling, and say when you feel it.', remember: 'Name the feeling',
});
