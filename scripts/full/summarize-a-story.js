// One idea: five short answers hold the important events, and together they make the summary.
// The story of Bea's wall is new. It is not in the lesson, its practice or its exam.
const wall = shape([[-210, -120], [210, -120], [210, 120], [-210, 120]], 'white');
const can = inTurn(shape([[-34, -30], [34, -30], [30, 44], [-30, 44]], 'blue'), trail(ellipse(0, -30, 34, 9), 'blue', 5), trail(ellipse(0, -30, 36, 40, 180, 360), 'white', 4));
const sunset = inTurn(together(...[['pink', -92], ['orange', -52], ['pink', -12]].map(([color, y]) => trail(along(`M-190 ${y}C-90 ${y - 22} 60 ${y + 22} 190 ${y}`), color, 16))), blob(ellipse(0, 62, 66, 66, 180, 360), 'yellow', .7), trail(along('M-190 66C-80 56 80 76 190 66'), 'orange', 12));
const row = (ask, answer, i, color) => together(during(0, .35, from(ask, 80, 180 + i * 84, color, 50)), during(.35, 1, from(answer, 460, 180 + i * 84, 'white', 48)));

lesson({
  boards: [
    { title: "The story: Bea's wall", lines: [
      ['Bea wanted to paint a blue sky on the school wall.', during(0, .4, at(900, 300, 1.2, wall)), during(.3, .8, at(300, 260, 1.2, someone('green', { hair: 'long', hands: [[-62, 112], [100, 60]] }))), during(.7, 1, label('Bea', 300, 565, 'green', 50))],
      ['She wore her yellow slippers.', during(.2, .9, together(...[270, 330].map((x) => blob(ellipse(x, 505, 26, 11), 'yellow', .8))))],
      ['But the blue paint ran out.', during(0, .6, at(560, 460, 1, can)), during(.5, 1, label('empty!', 560, 565, 'blue', 48))],
      ['So she painted a sunset instead, in orange and pink.', during(.1, .9, at(900, 300, 1.2, sunset))],
      ['Now everyone stops to look at it.', during(.1, .8, together(...[['blue', 'short', 760], ['pink', 'bun', 880], ['orange', 'short', 1000]].map(([color, hair, x]) => at(x, 490, .55, someone(color, { hair })))))],
    ] },
    { title: 'Five questions', lines: [
      ['To summarize it, answer five questions. Who? Bea.', during(.5, 1, row('Who?', 'Bea', 0, 'yellow'))],
      ['Wanted what? To paint a blue sky.', row('Wanted what?', 'to paint a blue sky', 1, 'green')],
      ['But what happened? The blue paint ran out.', row('But?', 'the blue paint ran out', 2, 'orange')],
      ['So what did she do? She painted a sunset.', row('So?', 'she painted a sunset', 3, 'pink')],
      ['How did it end? Everyone stops to look.', row('The end?', 'everyone stops to look', 4, 'blue')],
      ['Leave out the yellow slippers. The story makes sense without them.', during(.1, .5, from('yellow slippers', 80, 640, 'white', 48)), during(.6, 1, rule([70, 624], [440, 624], 'red', 7)), during(.6, 1, from('a small detail', 500, 640, 'red', 48))],
    ] },
    { title: 'The summary', lines: [
      ['Now join your answers in order, and use your own words.'],
      ['Bea planned a blue sky, but she had no more blue paint.', during(0, .9, together(from('Bea planned a blue sky,', 120, 240, 'white', 56), from('but she had no more blue paint.', 120, 320, 'white', 56)))],
      ['The wall became a sunset that people love to see.', during(0, .9, together(from('The wall became a sunset', 120, 420, 'white', 56), from('that people love to see.', 120, 500, 'white', 56)))],
    ] },
  ],
  turn: [
    ['Think of a film or a story that you like.', during(0, .7, label('Think of a film or a story.', 640, 290, 'white', 58))],
    ['Answer the five questions.', during(0, .8, label('Who? Wanted? But? So? The end?', 640, 410, 'yellow', 54))],
    ['Can you tell it in two sentences?', during(0, .8, label('Can you tell it in two sentences?', 640, 530, 'green', 54))],
    1.5,
  ],
});
