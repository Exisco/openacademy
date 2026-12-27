// A house looks like a friendly thing to tell about, so it is often the first guess, but an address is private.
const flower = (color) => () => {
  sketch('M0 96C6 64 -4 40 0 18', '#1c8a4a', 9); inked('M2 72C22 44 46 44 60 52C48 76 24 82 2 72Z', '#2fa866', 5);
  for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 2 * Math.PI / 5); inked('M0 -8C-22 -20 -18 -50 0 -50C18 -50 22 -20 0 -8Z', color, 5); g.restore(); }
  disc(0, 0, 13, INK); disc(0, 0, 9, '#ffd23e');
};
const lock = () => { sketch('M-20 0V-22C-20 -50 20 -50 20 -22V0', INK, 9); inked('M-32 0H32V44H-32Z', '#ffd23e'); disc(0, 20, 6, INK); };

puzzle({
  question: 'What can Tess tell?',
  hint: 'Her class asks about her family. A, or B?',
  a: (p) => {
    inked('M300 104H450V194H300Z', '#fff3cf'); inked('M276 104L375 24L474 104Z', '#e2574c'); inked('M356 194V140H394V194Z', '#8a5a2b');
    text('12 Mango Street', 375, 250, 48, INK, 380);
    placed(530, 100, .95 * pop(seg(p, .3, .6)), lock);
  },
  b: (p) => {
    [['#ff8fb8', 270], ['#ffb31a', 375], ['#7fb8ff', 480]].forEach(([color, x], i) => placed(x, 80, 1 + .12 * Math.sin(Math.PI * seg(p, .2 + i * .15, .5 + i * .15)), flower(color)));
    text('We grow flowers!', 375, 250, 48, INK, 380);
  },
  why: ['A is her address. It is private.', 'B is what they like to do.'],
  thinking: 'What is private?',
  answer: 'B', reply: "It's B!",
  tip: 'Tell what you do together, and keep your address private!', remember: 'Address: private',
});
