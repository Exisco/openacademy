// One idea: the lesson's own sentence, "I feel ... when ..., because .... Can we ...?", tells the truth kindly.
// Ken, Mama and the new baby are new. Dina and Ramil's story is left for the child to read, because the practice asks about it.
const book = together(shape([[0, 0], [-62, -14], [-62, 62], [0, 76]], 'blue'), shape([[0, 0], [62, -14], [62, 62], [0, 76]], 'blue'));
const baby = inTurn(blob(ellipse(0, 20, 78, 40), 'yellow', .5), blob(ellipse(-46, 0, 28, 28), 'white', .2), together(trail(ellipse(-56, -2, 6, 4, 0, 180), 'white', 5), trail(ellipse(-36, -2, 6, 4, 0, 180), 'white', 5)));
const sad = inTurn(trail(ellipse(0, 0, 50, 50), 'blue', 7), together(...[-17, 17].map((x) => trail(ellipse(x, -10, 3, 5), 'white', 6)), trail(ellipse(0, 30, 20, 14, 200, 340), 'white', 6)));
const puffs = together(trail(ellipse(330, 245, 8, 8), 'white', 5), trail(ellipse(352, 218, 12, 12), 'white', 5));
const part = (words, tag, i, color) => together(during(0, .7, from(words, 80, 190 + i * 88, 'white', 52)), during(.5, 1, from(tag, 965, 190 + i * 88, color, 48)));

lesson({
  boards: [
    { title: 'What does Ken feel?', lines: [
      ['Every night, Ken and Mama read a story.', during(0, .4, at(230, 330, 1.15, someone('green'))), during(.3, .7, at(780, 330, 1.15, someone('pink', { hair: 'long' }))), during(.7, 1, at(500, 400, 1, book))],
      ['Now there is a new baby, and no time for stories.', during(.1, .6, at(1010, 470, 1.1, baby))],
      ['Mama asks, is something wrong?', during(.1, .8, label('Is something wrong?', 830, 235, 'pink', 48))],
      ["I'm okay, says Ken. He smiles, but he isn't okay.", during(0, .3, label("I'm okay.", 230, 630, 'green', 52)), during(.5, .9, together(puffs, at(415, 165, .95, sad)))],
      ['If he hides his feeling, Mama has to guess.', during(.3, .8, label('?', 780, 180, 'yellow', 70))],
    ] },
    { title: 'Tell it kindly', lines: [
      ['So Ken takes a slow breath, and tells the truth.'],
      ['I feel sad', part('I feel sad', 'the feeling', 0, 'blue')],
      ['when we skip our story,', part('when we skip our story,', 'when', 1, 'orange')],
      ['because I love reading with you.', part('because I love reading with you.', 'why', 2, 'green')],
      ['Can we read tonight?', part('Can we read tonight?', 'ask', 3, 'pink')],
      ["He doesn't shout, and he doesn't blame Mama or the baby.", during(.1, .9, from('no shouting, no blaming', 80, 560, 'yellow', 52))],
      ['Mama listens. And that night, they read together.', during(.3, 1, at(800, 540, 1.1, book))],
    ] },
  ],
  turn: [
    ['Think of one feeling from today. It can be a happy one!', during(0, .7, label('Think of one feeling from today.', 640, 280, 'white', 56))],
    ['Say, I feel, when, because.', during(0, .8, label('I feel ... when ..., because ...', 640, 400, 'green', 58))],
    ['Who at home would you like to tell?', during(0, .8, label('Who would you like to tell?', 640, 520, 'yellow', 58))],
    1,
  ],
});
