// Jumping in feels brave, so A is often the first guess. The lesson says: shout for an adult, and never go into the water to help.
// The exam's question is about an adult worker's partner, and this one is about a child.
const person = (x, y, arms, color) => { disc(x, y, 24, INK); disc(x, y, 17, '#ffe0bd'); sketch(`M${x} ${y + 24}V${y + 78}`, color, 15); sketch(arms, INK, 9); };
const water = () => { inked('M330 176q24 -14 48 0t48 0 48 0 48 0 48 0V216H330Z', '#bfe6ff', 6); disc(500, 156, 22, INK); disc(500, 156, 15, '#ffe0bd'); sketch('M478 168L456 132M522 168L544 132', INK, 9); };
const ground = () => sketch('M180 200H322', '#8a5a33', 14);
const act = (child, words, told) => (p, color) => { water(); ground(); child(); text(p > .2 ? told : words, 375, 264, 46, p > .2 ? color : INK, 410); };

puzzle({
  question: 'How can you help?',
  hint: 'Someone falls into the pond. Jump in, or shout for an adult?',
  a: act(() => { person(330, 50, 'M330 88L372 60M330 88L296 66', '#c2185b'); sketch('M330 126L362 142M330 126L300 148', INK, 9); }, 'jump in', 'two people in danger'),
  b: act(() => { person(240, 72, 'M240 106L268 88M240 106L212 88', '#1c8a4a'); sketch('M240 148L224 192M240 148L256 192', INK, 9); sketch('M282 66L304 56M284 80H310M282 94L304 104', INK, 6); }, 'shout for an adult', 'an adult can reach out'),
  why: ['If you jump in, two people are in danger.', 'If you shout, an adult can reach out with a pole or a rope.'],
  thinking: 'Stay safe!',
  answer: 'B', reply: "It's B.",
  tip: 'Never go into the water to help. Shout for an adult!', remember: 'Shout, stay out',
});
