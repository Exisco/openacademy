// The lesson's own Tala and Sitti. One idea: smile, tell your name, and ask theirs. What they draw, and what Tala shows Sitti, are left for the story on the page.
const ball = inTurn(blob(ellipse(0, 0, 44, 44), 'orange', .5), trail(along('M-44 0C-20 -16 20 -16 44 0'), 'white', 5), trail(along('M0 -44C16 -16 16 16 0 44'), 'white', 5));
const crayon = inTurn(shape([[-60, -16], [40, -16], [40, 16], [-60, 16]], 'pink'), shape([[40, -16], [74, 0], [40, 16]], 'pink'), trail(along('M-70 58C-40 24 -20 84 10 52C30 30 50 74 80 46'), 'yellow', 6));
/** A speech bubble for one line of words. It points down to the left or right. */
const bubble = (words, x, y, wide, color, side) => together(
  during(0, .5, trail([[x - wide / 2, y - 52], [x + wide / 2, y - 52], [x + wide / 2, y + 26], [x + side * wide / 4 + 22, y + 26], [x + side * (wide / 4 + 22), y + 62], [x + side * wide / 4 - 22, y + 26], [x - wide / 2, y + 26], [x - wide / 2, y - 52]], color, 5)),
  during(.2, 1, label(words, x, y, 'white', 46)),
);
const TALA = [250, 330, 1.2], SITTI = [1010, 330, 1.2];

lesson({
  boards: [
    { title: 'Making a new friend', lines: [
      ['Look! A new girl is in class.', during(0, .9, at(...SITTI, someone('pink', { hair: 'long' })))],
      ['She is alone.'],
      ['Tala walks over, and smiles.', during(0, .8, at(...TALA, someone('orange', { hair: 'bunches' }))), during(.6, 1, label('Tala', 250, 640, 'orange', 54))],
      ['Hello! I am Tala.', bubble('Hello! I am Tala.', 400, 200, 440, 'orange', -1)],
      ['What is your name?', during(0, .8, label('What is your name?', 610, 400, 'orange', 48))],
      ['I am Sitti.', bubble('I am Sitti.', 900, 200, 300, 'pink', 1), during(.5, 1, label('Sitti', 1010, 640, 'pink', 54))],
      ["Now they know each other's names!"],
    ] },
    { title: 'Tala and Sitti', lines: [
      ['Tala likes to play ball.', at(230, 270, .9, someone('orange', { hair: 'bunches' })), during(.4, 1, at(420, 330, 1.1, ball))],
      ['Sitti likes to draw.', at(1010, 270, .9, someone('pink', { hair: 'long' })), during(.4, 1, at(800, 320, 1.1, crayon))],
      ['They like different things.', during(.1, .9, label('Different is all right!', 620, 530, 'yellow', 58))],
      ['That is all right!'],
      ['Sitti shows Tala how to draw.'],
      ['Now they are friends!', during(0, .8, label('Now they are friends!', 600, 630, 'white', 58))],
      ['Read their story to find out more!'],
    ] },
  ],
  turn: [
    ['Think of a friend.', during(0, .8, together(at(540, 260, .8, someone('blue')), at(740, 260, .8, someone('green', { hair: 'bun' }))))],
    ['What do you like about your friend?', during(0, .8, label('What do you like about your friend?', 640, 530, 'white', 52))],
    2,
    ['Tell someone at home!', label('Tell someone at home!', 600, 640, 'yellow', 54)],
  ],
});
