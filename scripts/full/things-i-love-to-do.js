// Nilo loves spinning tops, and his top falls over. One idea: an interest is what you like, and practice can make it an ability too.
// Nilo and the tops are not in the lesson, because its practice asks about Migs and his flute, and its exam tells about other children.
// Its first video had an ElevenLabs voice. This line gives the files a new name, so that GitHub makes them again with Juniper.
/** A wooden top around 0, 0: 92 up and 78 down. */
const top = (color) => inTurn(
  blob(along('M-60 -36C-60 -70 60 -70 60 -36C60 12 14 40 0 78C-14 40 -60 12 -60 -36'), color, .45),
  together(trail(ellipse(0, -36, 59, 18, 0, 180), 'white', 5), rule([0, -62], [0, -92], 'white', 9)),
);
/** Lines beside a top that spins. */
const whirl = together(...[1, -1].flatMap((side) => [-46, -14].map((y, i) => at(0, 0, 1, trail(ellipse(0, y, 84 - i * 14, 22, -35, 50), 'white', 5), { flip: side < 0 }))));
const spinning = (color) => together(during(0, .7, top(color)), during(.6, 1, whirl));
const heart = blob(along('M0 34C-60 -6 -34 -48 0 -18C34 -48 60 -6 0 34'), 'pink', .7);
const nilo = (hands) => someone('green', { hands });
const DAYS = [0, 1, 2, 3, 4].map((i) => 480 + i * 66);

lesson({
  boards: [
    { title: 'Things I love to do', lines: [
      ['This is Nilo.', during(0, .9, at(200, 290, 1.1, nilo([[-62, 112], [66, 74]])))],
      ['He loves spinning tops!', during(0, .4, trail(ellipse(440, 220, 118, 96), 'white', 4)), during(.2, .5, together(trail(ellipse(306, 262, 13, 11), 'white', 4), trail(ellipse(274, 276, 7, 6), 'white', 4))), during(.3, .8, at(412, 226, .72, top('orange'))), during(.7, 1, at(498, 200, .62, heart))],
      ['An interest is something you like to do, or learn about.', during(0, .3, from('An interest', 650, 210, 'orange', 58)), during(.3, .7, from('something you like to do', 650, 275, 'white', 44)), during(.7, 1, from('or learn about', 650, 330, 'white', 44))],
      ['But his top falls over every time.', during(0, .6, at(440, 470, .85, top('orange'), { turn: 72 })), during(.6, 1, trail(ellipse(440, 470, 118, 100, -80, -20), 'white', 5))],
      ['An ability is something you can do well.', during(0, .3, from('An ability', 650, 450, 'blue', 58)), during(.3, .9, from('something you can do well', 650, 515, 'white', 44))],
      ['Nilo is not there yet, and that is okay!', during(.1, .6, label('not yet!', 440, 625, 'yellow', 52))],
    ] },
    { title: 'Grow what you love', lines: [
      ['Nilo asks his aunt to show him how.', during(0, .3, label('Ask', 220, 180, 'pink', 56)), during(.1, .6, at(130, 290, .9, someone('pink', { hair: 'bun', hands: [[-62, 112], [66, 120]] }))), during(.4, .8, at(320, 325, .75, nilo([[-62, 112], [62, 112]]))), during(.7, 1, at(226, 433, .45, top('orange')))],
      ['He practices a little each day.', during(0, .4, label('Practice', 640, 180, 'blue', 56)), during(.2, 1, together(...DAYS.map((x, i) => during(i * .15, i * .15 + .4, together(shape([[x, 270], [x + 54, 270], [x + 54, 324], [x, 324]], 'blue'), (p) => check(x + 12, 278, seg(p, .5, 1), { size: 32 })))))), during(.6, 1, label('a little each day', 640, 400, 'white', 44))],
      ['Look! It spins longer and longer.', during(0, .3, label('Notice', 1050, 180, 'green', 56)), during(.2, 1, inTurn(...[60, 130, 210].map((long, i) => together(at(930, 262 + i * 92, .42, top('orange')), trail(along(`M970 ${262 + i * 92}q${long / 8} -22 ${long / 4} 0t${long / 4} 0t${long / 4} 0t${long / 4} 0`), 'white', 5))))), during(.8, 1, label('longer and longer', 1040, 540, 'white', 44))],
    ] },
    { title: 'I can do it!', lines: [
      ['Now Nilo can spin his top well.', during(0, .5, at(240, 300, 1.15, nilo([[-66, 30], [66, 30]]))), during(.4, 1, at(480, 445, 1, spinning('orange')))],
      ['His interest is an ability too!', during(0, .5, from('interest', 700, 240, 'orange', 60)), during(.5, 1, from('and ability!', 700, 315, 'blue', 60))],
      ['Next time something is hard,'],
      ['he can trust himself to try.', during(0, .8, from('"I can try!"', 700, 430, 'green', 60))],
      ['That is self-confidence.', during(0, .8, label('self-confidence', 640, 640, 'yellow', 68))],
    ] },
  ],
  turn: [
    ['What do you love to do?', label('What do you love to do?', 640, 290, 'orange', 60)],
    2,
    ['What small step can you try this week?', label('What small step can you try this week?', 640, 430, 'white', 54)],
    2,
    ['Tell someone at home!', label('Tell someone at home!', 600, 570, 'yellow', 58)],
  ],
});
