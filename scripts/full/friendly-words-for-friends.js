// One idea: the same message sounds like an office or like a friend, and a few small changes make it friendly.
// Noel, Tess and the umbrella are new. The notes in the lesson, its practice and its exam say other things.
const umbrella = inTurn(blob(along('M-80 10C-74 -76 74 -76 80 10C60 -10 40 -10 27 10C14 -10 -14 -10 -27 10C-40 -10 -60 -10 -80 10Z'), 'pink', .5), trail(along('M0 2V70C0 94 34 94 34 70'), 'white', 7));
const note = (x, color) => shape([[x, 125], [x + 540, 125], [x + 540, 520], [x, 520]], color);
const words = (list, x, color) => inTurn(...list.map((row, i) => from(row, x, 195 + i * 88, color, 42)));

lesson({
  boards: [
    { title: 'One message, two notes', lines: [
      ['Noel finds an umbrella. It belongs to his friend Tess.', during(.1, .7, at(1010, 62, .62, umbrella))],
      ['First, he writes this. Your umbrella was found. Kindly collect it.', during(0, .25, note(60, 'white')), during(.2, 1, words(['Dear Miss Lim,', 'Your umbrella was found.', 'Kindly collect it.', 'Respectfully, N. Ramos'], 85, 'white'))],
      ['It sounds like a letter from an office!', during(.2, .9, label('like an office', 330, 590, 'white', 50))],
      ["So he tries again. Hi, Tess! I've got your umbrella! Come get it at recess!", during(0, .25, note(660, 'yellow')), during(.2, 1, words(['Hi, Tess!', "I've got your umbrella!", 'Come get it at recess!', 'Your friend, Noel'], 685, 'yellow'))],
      ['Now it sounds like a friend.', during(.2, .9, label('like a friend', 930, 590, 'yellow', 50))],
    ] },
    { title: 'Make your words friendly', lines: [
      ['Friendly, everyday words are called informal.', during(.3, .9, from('informal = friendly, everyday', 80, 185, 'yellow', 52))],
      ['Say hi, and use the name that you always use.', during(0, .8, from('1. Hi, Tess!', 80, 290, 'pink', 52))],
      ['Choose short, everyday words. Say get, and not collect.', during(0, .8, from('2. get, not collect', 80, 375, 'green', 52))],
      ["Join two words. I have becomes I've.", during(0, .8, from("3. I have becomes I've", 80, 460, 'blue', 52))],
      ['Informal words fit friends, family, and people you know well.', during(.1, .9, from('for friends and family', 80, 570, 'white', 52))],
      ["For someone you don't know, use formal words, like the first note.", during(.1, .9, from("formal: someone you don't know", 80, 645, 'orange', 52))],
    ] },
  ],
  turn: [
    ['Think of a friend, and some good news.', during(0, .7, label('Think of a friend and good news.', 640, 280, 'white', 56))],
    ['Write two friendly sentences.', during(0, .7, label('Write two friendly sentences.', 640, 400, 'green', 56))],
    ['Read them aloud. How do they sound?', during(0, .8, label('How do they sound?', 640, 520, 'yellow', 60))],
    1,
  ],
});
