// The lesson's own paper bridge. One idea: ask, guess, try, and then change just one thing. It gives no numbers of caps, so the child has to test.
const book = (x, y, color) => together(shape([[x, y], [x + 190, y], [x + 190, y + 90], [x, y + 90]], color), rule([x + 14, y + 72], [x + 176, y + 72], 'white', 4));
const books = (y) => together(book(90, y, 'blue'), book(680, y, 'blue'));
const cap = blob(ellipse(0, 0, 24, 11), 'red', .8);
const caps = inTurn(...[[450, 0], [510, 0], [480, -22]].map(([x, y]) => at(x, 372 + y, 1, cap)));
const fan = trail([[90, 250], ...Array.from({ length: 9 }, (_, i) => [130 + i * 40, i % 2 ? 250 : 180])], 'yellow', 8);
const pleats = together(...[0, 1, 2, 3].map((i) => rule([190 + i * 9, 446 - i * 14], [760 + i * 9, 446 - i * 14], i % 2 ? 'white' : 'yellow', 6)), trail([[190, 446], [199, 432], [208, 418], [217, 404]], 'yellow', 6), trail([[760, 446], [769, 432], [778, 418], [787, 404]], 'yellow', 6));

lesson({
  boards: [
    { title: 'Can paper be a bridge?', lines: [
      ['Put one flat sheet of paper across two books.', during(0, .5, books(400)), during(.4, .9, rule([200, 390], [760, 390], 'yellow', 8))],
      ['Ask a question. How many bottle caps can it hold?', during(0, .3, from('1. Ask', 920, 220, 'pink', 54)), during(.4, .9, label('How many caps can it hold?', 480, 200, 'white', 50))],
      ['Make a guess.', from('2. Guess', 920, 310, 'orange', 54)],
      ['Then try it. Add the caps gently, one at a time.', during(0, .3, from('3. Try', 920, 400, 'green', 54)), during(.4, 1, caps)],
      ['When the bridge falls, count how many it held before that.', during(0, .5, trail(along('M200 390C330 400 400 540 480 540C560 540 630 400 760 390'), 'orange', 7)), during(.5, 1, from('Count!', 920, 490, 'white', 54))],
    ] },
    { title: 'Now change one thing', lines: [
      ['Fold a new sheet of the same paper, like a fan.', during(.2, .9, fan)],
      ['Lay it so that the folds go from book to book.', during(0, .4, books(456)), during(.3, 1, pleats)],
      ['Keep the rest the same: the paper, the space and the caps.', during(.2, .5, from('same paper', 880, 210, 'white', 50)), during(.5, .7, from('same space', 880, 280, 'white', 50)), during(.7, 1, from('same caps', 880, 350, 'white', 50))],
      ["If you change two things, you can't tell which one helped.", during(.2, .9, label('Change only one thing!', 610, 645, 'yellow', 58))],
    ] },
  ],
  turn: [
    ['Will the folded bridge hold more? Test it!', during(0, .8, label('Will it hold more? Test it!', 640, 280, 'white', 60))],
    ['Then ask, what if?', during(0, .8, label('What if ...?', 640, 410, 'yellow', 72))],
    ['Change one thing, and try again!', during(0, .8, label('Change one thing. Try again!', 640, 540, 'green', 58))],
    1,
  ],
});
