// A huge wall sounds important, so A is often the first guess. But take it out, and the story still works. Bea's story is only in this lesson's video.
const wall = () => { inked('M170 60H580V196H170Z', '#e6d3c2'); sketch('M170 106H580M170 151H580M272 60V106M375 60V106M478 60V106M221 106V151M324 106V151M426 106V151M529 106V151M272 151V196M375 151V196M478 151V196', '#a98a72', 5); sketch('M170 60H580V196H170Z'); };
const can = () => { inked('M318 62H436L426 192H328Z', '#eef4ff'); inked('M316 62C316 44 438 44 438 62C438 80 316 80 316 62Z', '#fff'); sketch('M320 56C326 0 428 0 434 56', INK, 6); sketch('M356 80V122M380 80V100', '#0b4fd9', 11); };
const out = (draw, words, keep) => (p, color) => {
  draw();
  text(words, 375, 250, 50, INK, 400);
  if (p > .3 && !keep) sketch('M196 150L554 86', color, 13);
  if (p > .3 && keep) sketch('M478 124l22 26l46 -62', color, 15);
};

puzzle({
  question: 'Which goes in a summary?',
  hint: "On a huge wall, Bea's blue paint ran out, so she painted a sunset.",
  a: out(wall, 'a huge wall', false),
  b: out(can, 'no more blue paint', true),
  why: ["Leave out the wall's size. The story still makes sense.", "Leave out B, and we can't tell why she painted a sunset."],
  thinking: 'Leave one out',
  answer: 'B', reply: "It's B.",
  tip: 'A summary keeps the events that the story needs.', remember: 'Keep what matters',
});
