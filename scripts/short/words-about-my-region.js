// A famous waterfall sounds like the answer, because products can be famous too. But nobody made or grew it. Neither thing is in the lesson, its practice or its exam.
const falls = () => { inked('M170 34H300V196H170Z', '#8fbf6a'); inked('M450 34H580V196H450Z', '#8fbf6a'); inked('M300 44Q375 24 450 44V196H300Z', '#9fdcff'); sketch('M336 60V176M375 56V150M414 60V180', '#fff', 9); inked('M250 184Q290 168 330 184T410 184T500 184V206H250Z', '#4aa8ea', 5); };
const woven = () => { inked('M200 158C250 110 500 110 550 158C500 204 250 204 200 158Z', '#e9c08f'); inked('M290 146C290 20 460 20 460 146C420 164 330 164 290 146Z', '#e9c08f'); sketch('M300 100L346 148M318 66L394 154M352 52L442 146M452 100L404 150M434 66L356 154M398 52L308 146', '#a9743a', 4); sketch('M290 128C330 148 420 148 460 128', '#c8102e', 14); };
const thing = (draw, words, told) => (p, color) => { draw(); text(p > .2 ? told : words, 375, 254, 48, p > .2 ? color : INK, 410); };

puzzle({
  question: 'Which is a product?',
  hint: 'A famous waterfall, or a woven hat? A, or B?',
  a: thing(falls, 'a famous waterfall', 'nobody made it'),
  b: thing(woven, 'a woven hat', 'people make it'),
  why: ['The waterfall is famous, but nobody made it.', 'People make hats, to use or sell.'],
  thinking: 'Who made it?',
  answer: 'B', reply: "It's B!",
  tip: 'A product is something that people grow or make!', remember: 'Grow or make',
});
