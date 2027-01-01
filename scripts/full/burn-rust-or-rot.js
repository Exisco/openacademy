// The lesson's own Nita and her three things, and then the three changes of the title. One idea: a chemical property tells how a material can become something new.
// The lesson calls her Aling Nita. The voice says only Nita, because it speaks English. The eggshell test is left for the lesson.
const nail = (color) => inTurn(rule([-90, 0], [70, 0], color, 15), rule([-94, -24], [-94, 24], color, 13), trail([[70, -7], [98, 0], [70, 7]], color, 7));
const crumbs = together(...[[-60, 34], [-20, 44], [22, 34], [56, 46], [4, 62]].map(([x, y]) => blob(ellipse(x, y, 7, 5), 'orange', .9)));
const bag = inTurn(trail(along('M-70 60V6L-50 18L-34 -14L-10 10L10 -22L30 8L48 -6L70 26V60Z'), 'yellow', 7), together(...[[-36, 38], [10, 32], [42, 42]].map(([x, y]) => trail(ellipse(x, y, 10, 7), 'yellow', 5))));
const wrapper = inTurn(blob(along('M-60 -34H60V34H-60Z'), 'blue', .35), together(trail([[-60, -34], [-92, -46], [-82, 0], [-92, 46], [-60, 34]], 'blue', 7), trail([[60, -34], [92, -46], [82, 0], [92, 46], [60, 34]], 'blue', 7)));
const flame = inTurn(blob(along('M0 52C-54 46 -50 -2 -20 -28C-18 -8 -6 -10 -4 -24C-4 -44 4 -56 16 -64C12 -34 48 -22 44 14C42 40 24 52 0 52Z'), 'orange', .6), blob(along('M2 46C-20 40 -14 10 4 -4C6 12 24 16 20 32C18 42 10 46 2 46Z'), 'yellow', .8));
const soil = inTurn(blob(along('M-84 14C-50 -6 50 -6 84 14V50H-84Z'), 'orange', .4), trail(along('M-44 30C-28 14 -14 44 2 28C14 16 28 40 44 26'), 'pink', 9), blob(along('M-20 -6C-6 -48 40 -52 54 -50C50 -18 22 0 -20 -6Z'), 'green', .6));
const way = (ink, word, into, i, color) => together(during(0, .5, at(170, 200 + i * 132, 1, ink)), during(.1, .4, from(word, 300, 215 + i * 132, color, 60)), during(.4, 1, from(into, 500, 215 + i * 132, 'white', 50)));

lesson({
  boards: [
    { title: 'Behind the house', lines: [
      ['Nita finds three things behind her house. They were there for a year.'],
      ['The iron nail is brown and crumbly.', during(0, .6, at(230, 290, 1.25, nail('orange'))), during(.5, .9, at(230, 290, 1.25, crumbs)), during(.3, .9, label('iron nail', 230, 460, 'orange', 50))],
      ['The paper bag is almost gone.', during(0, .7, at(640, 290, 1.25, bag)), during(.3, .9, label('paper bag', 640, 460, 'yellow', 50))],
      ['But the plastic wrapper looks nearly the same.', during(0, .6, at(1030, 290, 1.25, wrapper)), during(.3, .9, label('plastic wrapper', 1030, 460, 'blue', 50))],
      ['Why? Because each material changes in its own way.', during(.2, .9, label('Each one changes in its own way.', 600, 590, 'white', 54))],
    ] },
    { title: 'Burn, rust or rot', lines: [
      ['Some materials burn. Dry wood turns into ash, smoke and gases.', way(flame, 'burn', 'wood turns into ash, smoke', 0, 'yellow')],
      ['Some rust. Iron reacts with air and water, and brown rust forms.', way(at(0, 0, .8, nail('orange')), 'rust', 'iron, air, water: brown rust', 1, 'orange')],
      ['Some rot. Living things in the soil break down leaves and paper.', way(soil, 'rot', 'living things break it down', 2, 'green')],
      ["But living things can't break down most plastic."],
      ['Burning, rusting and rotting all make something new.', during(.1, .7, label('They make something new.', 600, 605, 'white', 52))],
      ['How a material can do that is called a chemical property.', during(.3, 1, label('a chemical property', 600, 670, 'yellow', 52))],
    ] },
  ],
  turn: [
    ['Look around your home. Find something made of wood, iron or paper.', during(0, .8, label('Find wood, iron or paper.', 640, 280, 'white', 58))],
    ['Could it burn? Could it rust? Could it rot?', during(0, .8, label('Could it burn, rust or rot?', 640, 400, 'green', 58))],
    ['Only look and think. Never test it with fire!', during(0, .8, label('Never test it with fire!', 640, 520, 'yellow', 58))],
    1,
  ],
});
