// The lesson's own Mang Isko. One idea: the six steps come in this order, and new fish go into the pond slowly.
// The amounts of fish and feed, and most of the safety rules, are left for the lesson.
const step = (n, words, y, color) => together(during(0, .3, from(`${n}.`, 80, y, color, 54)), during(.1, .8, from(words, 150, y, 'white', 52)));
const wave = (y, color = 'blue') => trail(along('M0 0C30 -14 60 14 90 0C120 -14 150 14 180 0C210 -14 240 14 270 0C300 -14 330 14 360 0').map(([x, v]) => [780 + x, y + v]), color, 7);
const walls = trail(along('M720 330H760C790 520 830 560 960 560C1090 560 1130 520 1160 330H1200'), 'orange', 9);
const tilapia = (color) => together(blob(ellipse(0, 0, 40, 20), color, .4), shape([[38, 0], [66, -20], [66, 20]], color), trail(ellipse(-20, -4, 2, 3), 'white', 5));
const bag = blob(along('M-70 -60C-90 0 -80 60 0 62C80 60 90 0 70 -60Z'), 'white', .12);
const tie = together(rule([-70, -60], [70, -60], 'pink', 9));
const pondLine = (x) => trail(along('M0 0C20 -12 40 12 60 0C80 -12 100 12 120 0C140 -12 160 12 180 0C200 -12 220 12 240 0C260 -12 280 12 300 0').map(([a, v]) => [x + a, 350 + v]), 'blue', 7);

lesson({
  boards: [
    { title: 'Six steps to raise fish', lines: [
      ['Mang Isko raises tilapia in a pond. First, he drains it and dries the bottom.', during(.1, .5, walls), during(.6, 1, step(1, 'Prepare the pond', 190, 'orange'))],
      ['Next, he lets in clean water, through a screen that keeps out wild fish.', during(0, .5, wave(375)), during(.2, .8, step(2, 'Fill it', 270, 'blue'))],
      ['Then he grows natural food, called plankton, in the water.', during(0, .6, together(...[[850, 450], [930, 500], [1010, 440], [1080, 480], [960, 420]].map(([x, y]) => blob(ellipse(x, y, 7, 7), 'green', .9)))), during(.1, .7, step(3, 'Grow natural food', 350, 'green'))],
      ['Fourth, he puts in young fish, when the day is cool.', during(0, .7, together(at(870, 505, .8, tilapia('yellow')), at(1040, 520, .8, tilapia('yellow'), { flip: true }))), during(.1, .7, step(4, 'Stock the fish', 430, 'yellow'))],
      ['After that, he feeds them, and checks the pond every day.', during(0, .4, step(5, 'Feed them', 510, 'pink')), during(.5, .9, step(6, 'Take care of the pond', 590, 'purple'))],
    ] },
    { title: 'Step 4: go slowly', lines: [
      ['A sudden change of temperature can hurt new fish, so he floats the closed bag for about fifteen minutes.', during(0, .3, pondLine(70)), during(.3, .7, together(at(220, 350, 1.1, bag), at(220, 350, 1.1, tie), at(215, 375, .7, tilapia('yellow')))), during(.6, 1, label('1. Float', 220, 540, 'yellow', 54))],
      ['He opens it, and adds pond water, a little at a time.', during(0, .4, together(pondLine(470), at(620, 350, 1.1, bag), at(615, 375, .7, tilapia('yellow')))), during(.4, .7, (p) => arrow([620, 170], [620, 270], p, { color: C.blue, width: 9 })), during(.5, 1, label('2. Add water', 620, 540, 'blue', 54))],
      ['Then he tips the bag gently, and the fish swim out.', during(0, .4, together(pondLine(870), at(980, 330, 1.1, bag, { turn: 70 }))), during(.4, .8, at(1120, 420, .7, tilapia('yellow'), { flip: true })), during(.5, 1, label('3. Tip', 1020, 540, 'green', 54))],
      ['Pond work is for adults. Children watch from a safe place, with an adult beside them who can swim.', during(.1, .8, label('Pond work is for adults.', 600, 645, 'white', 52))],
    ] },
  ],
  turn: [
    ['With an adult, use a bowl of water as your pond.', during(0, .8, label('A bowl of water is your pond.', 640, 280, 'white', 56))],
    ['Put paper fish and a little water in a small container, and float it.', during(0, .8, label('Float your paper fish.', 640, 400, 'yellow', 56))],
    ['Can you say each step as you do it?', during(0, .8, label('Say each step!', 640, 520, 'green', 58))],
    1.5,
  ],
});
