// The lesson's own Mang Isko. One idea: careful work keeps the people safe and the fish fresh.
// When to stop feeding, how much ice to use, and partial and total harvests are left for the lesson, because the practice and the exam ask about them.
const wave = (y) => trail(along('M0 0C30 -14 60 14 90 0C120 -14 150 14 180 0C210 -14 240 14 270 0C300 -14 330 14 360 0').map(([x, v]) => [130 + x, y + v]), 'blue', 7);
const walls = trail(along('M60 330H105C135 520 175 560 310 560C445 560 485 520 515 330H560'), 'orange', 9);
const tilapia = (color) => together(blob(ellipse(0, 0, 46, 24), color, .4), shape([[43, 0], [74, -22], [74, 22]], color), trail(along('M-24 -22L-14 -40L-2 -26L8 -42L18 -22'), color, 6), trail(ellipse(-24, -5, 2, 3), 'white', 5));
const sun = together(trail(ellipse(0, 0, 44, 44, 180, 360), 'yellow', 8), rule([-80, 2], [80, 2], 'yellow', 6), ...[200, 235, 270, 305, 340].map((a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return rule([60 * c, 60 * s], [82 * c, 82 * s], 'yellow', 6); }));
const precaution = (words, i, color) => from(words, 620, 190 + i * 100, color, 50);
const net = inTurn(rule([-4, -150], [-4, 130], 'white', 9), trail(along('M0 -120C90 -90 90 90 0 110'), 'white', 6), together(...[-80, -40, 0, 40, 80].map((y) => rule([0, y], [62 - Math.abs(y) / 4, y], 'white', 3)), ...[22, 44].map((x) => rule([x, -104 + x / 2], [x, 96 - x / 2], 'white', 3))));
const ice = (y) => together(...Array.from({ length: 7 }, (_, i) => { const x = 790 + i * 50; return blob([[x, y - 15], [x + 30, y - 19], [x + 34, y + 13], [x + 4, y + 17], [x, y - 15]], 'blue', .5); }));
const crate = trail([[765, 200], [765, 470], [1155, 470], [1155, 200]], 'orange', 9);

lesson({
  boards: [
    { title: 'Before anyone enters the pond', lines: [
      ["Mang Isko's tilapia are big enough to eat or sell, so it is time to harvest them.", during(0, .4, together(walls, wave(375))), during(.4, 1, inTurn(at(235, 440, .9, tilapia('pink')), at(385, 430, .9, tilapia('pink'), { flip: true }), at(310, 510, .9, tilapia('pink'))))],
      ['He starts early in the morning, because heat spoils fish faster.', during(0, .5, at(310, 250, 1, sun)), during(.2, .8, precaution('early in the morning', 0, 'yellow'))],
      ['With dry hands, an adult unplugs the electric pump.', during(.2, .9, precaution('pump unplugged', 1, 'pink'))],
      ['Adults work with partners, so that help is near. Thick gloves and boots protect them from sharp fins.', during(.1, .8, precaution('partners, gloves, boots', 2, 'green'))],
      ['Children stay out of the pond, and watch from a safe place beside an adult who can swim.', during(0, .6, precaution('children stay out', 3, 'orange'))],
    ] },
    { title: 'Be gentle, then keep them cold', lines: [
      ['The adults pull a long net slowly, from the deep end to the shallow end.', during(0, .3, trail(along('M60 330H90V560C260 560 420 470 600 330H640'), 'orange', 9)), during(.2, .4, trail([[90, 372], [548, 372]], 'blue', 6)), during(.3, .6, at(150, 400, .8, net)), during(.6, .9, (p) => arrow([250, 430], [400, 430], p, { color: C.white, width: 8 })), during(.4, .8, label('slowly', 330, 250, 'white', 52))],
      ['They lift the fish gently, because bruised fish spoil sooner.', during(.2, .8, label('gently', 330, 650, 'pink', 52))],
      ['They rinse the fish, and chill them at once in layers of ice, fish and ice.', during(0, .2, crate), during(.3, .5, ice(440)), during(.5, .75, together(at(860, 365, .9, tilapia('pink')), at(1040, 365, .9, tilapia('pink')))), during(.75, 1, ice(285)), during(.4, .8, label('ice, fish, ice', 960, 160, 'blue', 52))],
      ['Careful work keeps the people safe, and it keeps the fish fresh.', during(.2, .9, label('safe people, fresh fish', 900, 560, 'yellow', 52))],
    ] },
  ],
  turn: [
    ['With an adult, float paper fish in a basin of water.', during(0, .7, label('Float paper fish in a basin.', 640, 270, 'white', 56))],
    ['Catch them slowly with a strainer.', during(0, .7, label('Catch them slowly.', 640, 380, 'green', 56))],
    ['Say one safety rule for each step.', during(0, .8, label('Say one safety rule for each step.', 640, 490, 'yellow', 56))],
    ['When you finish, empty the basin.', during(0, .7, label('Then empty the basin.', 640, 600, 'white', 52))],
  ],
});
