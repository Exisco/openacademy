// The lesson's own Nico, Lola and Papa. One idea: the healthy and safe habits come from the family, and that is how they show love.
// What Nico's friend does at school, and who taught him, are left for the story on the page.
const soap = inTurn(blob(along('M-60 -26H60Q74 -26 74 -12V16Q74 30 60 30H-60Q-74 30 -74 16V-12Q-74 -26 -60 -26'), 'pink', .5), together(...[[-46, -56, 15], [-6, -68, 21], [38, -54, 13]].map(([x, y, r]) => trail(ellipse(x, y, r, r), 'blue', 5))));
const meal = inTurn(blob(ellipse(0, 0, 100, 44), 'white', .12), blob(along('M-72 0C-66 -46 -10 -46 -4 0Z'), 'white', .6), together(blob(ellipse(32, -6, 34, 20), 'white', .4), blob(ellipse(32, -8, 13, 10), 'yellow', .9)), together(...[-34, -8, 18].map((x) => blob(along(`M${x} 26C${x + 6} 10 ${x + 24} 10 ${x + 30} 26C${x + 22} 34 ${x + 8} 34 ${x} 26`), 'green', .7))));
const brush = inTurn(rule([-84, 14], [34, 14], 'blue', 14), rule([34, 14], [84, 14], 'blue', 14), together(...[42, 54, 66, 78].map((x) => rule([x, 0], [x, -22], 'white', 7))));
const heart = blob(along('M0 40C-74 -10 -40 -60 0 -26C40 -60 74 -10 0 40'), 'pink', .7);
const crossing = together(rule([90, 500], [800, 500], 'white', 5), rule([90, 640], [800, 640], 'white', 5), ...[130, 250, 370, 490, 610].map((x) => shape([[x + 30, 515], [x + 90, 515], [x + 70, 625], [x + 10, 625]], 'white')));

lesson({
  boards: [
    { title: 'My family keeps me well', lines: [
      ['This is Nico. He just woke up!', during(0, .7, at(220, 270, 1.15, someone('blue'))), during(.5, .9, label('Nico', 220, 565, 'blue', 50))],
      ['Good morning, says Lola.', during(0, .8, at(540, 255, 1.25, someone('pink', { hair: 'bun' }))), during(.5, 1, label('Lola', 540, 565, 'pink', 50))],
      ["Let's wash our hands first!", during(0, .8, label("Let's wash our hands first!", 480, 650, 'pink', 52))],
      ['So Nico washes his hands with soap.', during(.1, .7, at(860, 220, 1, soap)), during(.5, .9, from('wash', 980, 235, 'white', 50))],
      ['He eats a good breakfast.', during(0, .7, at(860, 365, .9, meal)), during(.5, .9, from('eat well', 980, 380, 'white', 50))],
      ['And then he brushes his teeth.', during(0, .7, at(860, 500, .9, brush)), during(.5, .9, from('brush', 980, 520, 'white', 50))],
    ] },
    { title: 'Off to school', lines: [
      ['Shoes on, says Papa!', during(0, .8, at(330, 230, 1.3, someone('green', { hands: [[-62, 112], [84, 116]] }))), during(.4, .9, from('Shoes on!', 700, 200, 'green', 54))],
      ['And hold my hand when we cross the road.', during(0, .3, crossing), during(.2, .6, at(520, 300, 1.02, someone('blue', { hands: [[-78, 79], [62, 112]] }))), during(.5, 1, from('Hold my hand!', 700, 280, 'green', 54))],
      ['Lola helps Nico stay healthy. Papa helps Nico stay safe.', during(.1, .5, from('healthy', 860, 400, 'pink', 58)), during(.6, 1, from('and safe', 860, 480, 'green', 58))],
      ['That is how they show their love!', during(0, .8, at(1100, 170, 1.1, heart))],
      ["Nico's friend learned something at home too. Read the story to find out!"],
    ] },
  ],
  turn: [
    ['Who keeps you well at home?', during(0, .8, label('Who keeps you well at home?', 640, 280, 'white', 58))],
    2,
    ['Tell them, thank you!', during(0, .7, label('Tell them: thank you!', 640, 410, 'yellow', 62)), during(.4, 1, at(640, 540, 1.2, heart))],
    1,
  ],
});
