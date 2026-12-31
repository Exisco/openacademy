// The lesson's own Lito, Ate Joy, Papa and their plan. One idea: when each person has one small job, the family saves together.
// The voice says Joy without "Ate", because it would read that as the English word.
// What the money in the jar was for is left for the child to read, because the exam asks about it.
const bulb = inTurn(blob(along('M-18 34C-18 14 -44 4 -44 -26C-44 -82 44 -82 44 -26C44 4 18 14 18 34Z'), 'yellow', .8), together(rule([-16, 46], [16, 46], 'white', 7), ...[[-74, -26, -98, -26], [74, -26, 98, -26], [-54, -76, -72, -92], [54, -76, 72, -92]].map(([a, b, c, d]) => rule([a, b], [c, d], 'yellow', 6))));
const blades = inTurn(trail(ellipse(0, 0, 62, 62), 'blue', 7), together(...[0, 120, 240].map((turn) => at(0, 0, 1, blob(ellipse(0, -30, 14, 24), 'blue', .5), { turn }))), together(rule([0, 64], [0, 130], 'blue', 9), rule([-40, 132], [40, 132], 'blue', 9)));
const room = trail([[560, 610], [560, 170], [1130, 170], [1130, 610]], 'white', 7);
const jar = inTurn(blob(along('M-46 -50C-66 -36 -66 -20 -66 0V60Q-66 80 -46 80H46Q66 80 66 60V0C66 -20 66 -36 46 -50Z'), 'blue', .2), rule([-52, -62], [52, -62], 'orange', 14), together(...[[-28, 56], [20, 58], [-4, 30]].map(([x, y]) => blob(ellipse(x, y, 19, 19), 'yellow', .7))));
const job = (who, what, i, color) => together(during(0, .4, from(who, 80, 190 + i * 88, color, 52)), during(.3, 1, from(what, 330, 190 + i * 88, 'white', 48)));

lesson({
  boards: [
    { title: 'A room full of no one', lines: [
      ['Lito leaves the bedroom.', during(0, .4, room), during(.3, 1, at(190, 330, 1.05, someone('green')))],
      ['But the light is on, and the fan is on too.', during(0, .5, at(740, 330, 1.2, bulb)), during(.5, 1, at(970, 360, 1.2, blades))],
      ['Joy asks, who is in there?', during(0, .7, at(420, 330, 1.05, someone('pink', { hair: 'long' })))],
      ['Lito says, no one!', during(0, .8, label('no one!', 850, 580, 'yellow', 54))],
      ['Papa laughs. Then we are paying for a room full of no one!'],
    ] },
    { title: 'A plan to save together', lines: [
      ['So the family makes a plan to save together, and to waste less.'],
      ['Joy turns off the lights and the fan.', job('Ate Joy', 'lights and fan', 0, 'pink')],
      ['Lito checks that the faucet is closed.', job('Lito', 'the faucet', 1, 'green')],
      ['Papa mends the broken chair.', job('Papa', 'the broken chair', 2, 'orange')],
      ['And everyone helps plan the food, so nothing is thrown away.', job('Everyone', 'plan the food', 3, 'yellow')],
      ['When some money is left, they save it in a jar.', during(.2, .9, at(1010, 300, 1.4, jar))],
      ['What will the jar do for them? Read the story to find out!', during(.4, 1, label('Read the story!', 600, 630, 'yellow', 58))],
    ] },
  ],
  turn: [
    ['Look around your home with a grown-up.', during(0, .8, label('Look around your home.', 640, 270, 'white', 58))],
    ['What does your family try not to waste?', during(0, .8, label('What do you try not to waste?', 640, 390, 'green', 56))],
    1.5,
    ['Choose one small job for this week!', during(0, .8, label('Choose one small job!', 640, 510, 'yellow', 60))],
    1,
  ],
});
