// A child on a stage looks like someone who shares a talent, but this one only says who is best. Sharing helps or includes someone.
/** A child whose head is at 0, 0, 130 tall. `hand` is where the raised arm ends. */
const child = (color, hand) => () => {
  sketch('M-12 84V112M12 84V112', INK, 9); inked('M-22 30H22L28 86H-28Z', color, 6);
  sketch(`M18 42L${hand}M-18 42L-36 72`, INK, 14); sketch(`M18 42L${hand}M-18 42L-36 72`, '#c98a5a', 8);
  disc(0, 0, 31, INK); g.fillStyle = '#c98a5a'; g.beginPath(); g.ellipse(0, 6, 25, 23, 0, 0, 7); g.fill();
  disc(-9, 4, 3.5, INK); disc(9, 4, 3.5, INK); sketch('M-9 14Q0 23 9 14', INK, 3.5);
};
const kite = () => { inked('M0 -44L30 -8L0 38L-30 -8Z', '#ff8a1f', 5); sketch('M0 -44V38M-30 -8H30', INK, 4); sketch('M0 38q-12 10 0 20t0 20', INK, 4); };

puzzle({
  question: 'Who shares a talent?',
  hint: 'Both can make kites. A, or B?',
  a: (p) => {
    inked('M190 206H560V232H190Z', '#a9643a'); inked('M190 14H252C250 80 226 130 190 150Z', '#e2574c'); inked('M560 14H498C500 80 524 130 560 150Z', '#e2574c');
    placed(355, 92, 1 + .05 * Math.sin(Math.PI * seg(p, .2, .7)), child('#7fb8ff', '46 6'));
    placed(420, 82, .85, kite);
    text("I'm the best!", 375, 268, 38, p > .3 ? RED : INK, 380);
  },
  b: (p) => {
    placed(290, 92, 1, child('#7fb8ff', '46 44')); placed(470, 100, .92, child('#ff8fb8', '46 44'), true);
    placed(380, 126, .95 + .15 * Math.sin(Math.PI * seg(p, .2, .7)), kite);
    text('I can show you how!', 375, 262, 38, p > .3 ? GREEN : INK, 400);
  },
  why: ['A only says who is best.', 'B helps a friend learn.'],
  thinking: 'Who gets help?',
  answer: 'B', reply: "It's B!",
  tip: 'Sharing helps others, or includes them!', remember: 'Help someone!',
});
