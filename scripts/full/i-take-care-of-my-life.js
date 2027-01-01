// One idea: a life has four parts to take care of, and small acts do it. Andrea's day is new, and so is the helmet, as an example of staying safe.
// The word dignity is left for the lesson, because its self-check asks.
const heart = blob(along('M0 40C-74 -10 -40 -60 0 -26C40 -60 74 -10 0 40'), 'pink', .7);
const bike = together(trail(ellipse(-48, 20, 34, 34), 'white', 6), trail(ellipse(52, 20, 34, 34), 'white', 6), trail([[-48, 20], [-14, -28], [38, -28], [4, 20], [-48, 20]], 'green', 7), trail([[-14, -28], [4, 20]], 'green', 7), trail([[52, 20], [32, -48], [50, -52]], 'green', 7), rule([-28, -38], [-2, -38], 'white', 8));
const helmet = inTurn(blob(along('M-56 14C-58 -56 50 -62 58 14Z'), 'orange', .5), trail(along('M-30 18C-22 46 14 50 26 18'), 'white', 5), together(rule([-20, -22], [-8, 2], 'white', 5), rule([8, -28], [16, 0], 'white', 5)));
const phone = inTurn(shape([[-26, -46], [26, -46], [26, 46], [-26, 46]], 'blue'), rule([-56, 46], [56, -46], 'red', 9));
const talk = inTurn(blob(along('M-62 -40H44Q58 -40 58 -26V14Q58 28 44 28H-16L-40 52L-38 28H-62Q-76 28 -76 14V-26Q-76 -40 -62 -40Z'), 'pink', .3), together(...[-40, -8, 24].map((x) => blob(ellipse(x, -6, 6, 6), 'white', .9))));
const row = (ink, word, words, i, color) => together(during(0, .5, at(160, 190 + i * 120, .95, ink)), during(.1, .4, from(word, 290, 205 + i * 120, color, 58)), during(.3, .9, from(words, 560, 205 + i * 120, 'white', 50)));

lesson({
  boards: [
    { title: 'My life matters', lines: [
      ['Your life is important, and not because of your grades or your looks.', during(0, .4, at(350, 290, 1.3, someone('green', { hair: 'long' }))), during(.4, 1, at(800, 250, 1.8, heart))],
      ['You have worth simply because you are a person.', during(.1, .8, label('You have worth.', 800, 440, 'yellow', 60))],
      ['When you take care of yourself, you show respect for your life.', during(.2, .9, label('So take care of yourself.', 800, 540, 'white', 54))],
    ] },
    { title: 'Four parts to take care of', lines: [
      ['Andrea rides her bike after school, because her body needs to move.', row(bike, 'body', 'move and play', 0, 'green')],
      ['She always wears a helmet, and that is for her safety.', row(helmet, 'safety', 'wear a helmet', 1, 'orange')],
      ['Before bed, she puts the phone away, so that her mind can rest.', row(phone, 'mind', 'rest from screens', 2, 'blue')],
      ['Then she tells her uncle about a worry, because feelings need care too.', row(talk, 'feelings', 'talk to someone you trust', 3, 'pink')],
      ['Each act is small, but together they help her to stay well.', during(.2, .9, label('Small acts help you stay well.', 600, 670, 'yellow', 52))],
    ] },
  ],
  turn: [
    ['Which of the four parts did you take care of today?', during(0, .7, label('body, safety, mind, feelings', 640, 280, 'white', 58))],
    2,
    ['Which part needs a little more care?', during(0, .7, label('Which part needs more care?', 640, 400, 'green', 58))],
    1.5,
    ['Choose one small act for tomorrow.', during(0, .8, label('Choose one small act.', 640, 520, 'yellow', 60))],
    1,
  ],
});
