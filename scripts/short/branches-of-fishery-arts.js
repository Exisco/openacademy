// "Raised" sounds like "pulled up", so the fish on the hook is the first guess. In fishery arts, to raise a fish is to feed it and care for it.
/** Looks right, about 170 wide. */
const fish = (color) => () => {
  inked('M-60 0L-104 -34C-94 -12 -94 12 -104 34Z', color); inked('M-62 0C-36 -46 36 -44 66 0C36 44 -36 46 -62 0Z', color);
  sketch('M14 -20C24 -8 24 8 14 20', INK, 5); disc(40, -9, 5, INK);
};
const water = (x, y, wide, deep) => { g.fillStyle = '#9ed8f7'; g.fillRect(x, y, wide, deep); sketch(`M${x} ${y}h${wide}`, '#2b8fd0', 7); };

puzzle({
  question: 'Which fish is raised?',
  hint: 'Raised, as in fish culture. A, or B?',
  a: (p) => {
    water(180, 196, 390, 60);
    sketch('M190 60L400 22', '#8a5a2b', 11); sketch('M400 22V72', INK, 4);
    g.save(); g.translate(400, 118); g.rotate(-Math.PI / 2); g.scale(.72, .72); fish('#ffb31a')(); g.restore();
    const up = seg(p, .3, .7);
    if (up > 0) sketch(`M510 170V${170 - 110 * up}M492 ${190 - 110 * up}L510 ${170 - 110 * up}L528 ${190 - 110 * up}`, RED, 12);
  },
  b: (p) => {
    water(200, 130, 350, 118); sketch('M176 118L200 130V250H550V130L574 118', '#8a5a2b', 12);
    placed(300, 200, .62, fish('#ffb31a')); placed(460, 206, .62, fish('#ffb31a'));
    // A hand drops the feed. More of it falls while B is told about.
    inked('M236 24L330 22C356 22 372 42 366 60L340 72C322 78 300 70 290 62L236 66Z', '#c98a5a');
    [[352, 92], [374, 104], [338, 112], [392, 84], [366, 120], [410, 108]].slice(0, 3 + Math.round(3 * seg(p, .2, .6))).forEach(([x, y]) => disc(x, y, 7, '#8a5a2b'));
  },
  why: ['A is caught in the wild.', 'B is fed, and cared for.'],
  thinking: 'Who feeds it?',
  answer: 'B', reply: "It's B!",
  tip: 'To raise fish is to feed them, and care for them!', remember: 'Fed, cared for',
});
