// The lesson's own Aya, Danilo and Fatima. One idea: some words tell about the land, and some tell about what people there make and pass on.
// The words for farming, fishing and weaving are left for the lesson.
const land = inTurn(
  trail(along('M60 520L170 300L250 400L350 220L500 520'), 'green', 9),
  trail(along('M500 520H860'), 'yellow', 9),
  trail(along('M860 520C890 526 900 560 930 566'), 'orange', 9),
  together(...[570, 610].map((y) => trail(along(`M${y === 570 ? 940 : 910} ${y}q30 -20 60 0t60 0t60 0t40 0`), 'blue', 7))),
);
const nut = blob(along('M0 -46C34 -30 34 30 0 46C-34 30 -34 -30 0 -46Z'), 'green', .5);
const cloth = inTurn(shape([[-130, -70], [130, -70], [130, 70], [-130, 70]], 'red'), together(...[-86, 0, 86].map((x) => shape([[x, -46], [x + 32, 0], [x, 46], [x - 32, 0]], 'white'))));

lesson({
  boards: [
    { title: 'Words for the land', lines: [
      ['A region is a part of our country, with several provinces or cities.', during(.2, 1, land)],
      ["Aya's region is in the highlands. The land is high, with mountains.", during(0, .4, label('Aya', 350, 142, 'white', 46)), during(.3, .7, label('highlands', 350, 200, 'green', 54))],
      ['Low, flat land is called lowlands.', during(.2, .9, label('lowlands', 680, 480, 'yellow', 54))],
      ['Danilo lives near the coast, the land beside the sea.', during(0, .4, label('Danilo', 960, 420, 'white', 46)), during(.3, .8, label('coast', 960, 480, 'orange', 54))],
    ] },
    { title: 'Words for what people do', lines: [
      ["Pili nuts are a famous product of Danilo's region.", during(0, .5, together(...[180, 250, 320].map((x, i) => at(x, 230 + (i % 2) * 24, 1.2, nut)))), during(.4, .9, from('product', 520, 220, 'green', 64))],
      ['A product is something that people grow or make, to use or sell.', during(.2, .9, from('people grow or make it', 520, 285, 'white', 48))],
      ["In Fatima's region, T'boli people weave cloth.", during(0, .8, at(250, 470, 1.15, cloth))],
      ['The pattern comes from their tradition.', during(.4, 1, from('tradition', 520, 450, 'pink', 64))],
      ['A tradition is something that a group passes on for a long time.', during(.2, .9, from('a group passes it on', 520, 515, 'white', 48))],
    ] },
  ],
  turn: [
    ['Now think of your own region.', during(0, .8, label('My region', 640, 260, 'white', 64))],
    ['Is your home in the highlands, in the lowlands, or on the coast?', during(0, .9, label('highlands?  lowlands?  coast?', 640, 380, 'yellow', 56))],
    1.5,
    ['What do people grow or make there?', during(0, .8, label('What do people grow or make?', 640, 500, 'green', 56))],
    1.5,
  ],
});
