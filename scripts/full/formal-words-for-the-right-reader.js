// One idea: the reader and the reason decide how a note should sound. Bea and the school nurse are new; the lesson has Kiko and the barangay hall.
const paper = (x, y, w, h) => trail([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], 'white', 6);
const note = (words, y, color = 'white') => from(words, 95, y, color, 46);
const swap = (old, y) => from(old, 965, y, 'red', 46);

lesson({
  boards: [
    { title: 'A note to the school nurse', lines: [
      ['Bea wants the school nurse to teach her class first aid, so she writes a note.', during(.3, .9, paper(70, 130, 650, 270))],
      ["Hey, Nurse! Wanna teach us first aid? It'll be so cool!", inTurn(note('Hey, Nurse!', 200), note('Wanna teach us first aid?', 280), note("It'll be so cool!!!", 360))],
      ['This tone fits a friend, but not this reader. Tone is how the writer sounds.', during(.3, .9, from('tone: how you sound', 745, 270, 'yellow', 46))],
      ['Before you write, think about your purpose, or why you write.', during(.4, 1, from('purpose: why you write', 95, 490, 'green', 50))],
      ['Think about the situation, and about who will read it.', during(0, .5, from('context: the situation', 95, 570, 'orange', 50)), during(.5, 1, from('audience: the reader', 95, 650, 'pink', 50))],
    ] },
    { title: 'The formal note', lines: [
      ['Dear Nurse Aquino. That is a title and a name, instead of hey.', during(0, .2, paper(70, 130, 870, 400)), during(.1, .5, note('Dear Nurse Aquino:', 200, 'yellow')), during(.6, 1, swap('not: Hey', 200))],
      ['We would like to invite you to teach our class first aid.', during(0, .7, together(note('We would like to invite you', 285), note('to teach our class first aid.', 345))), during(.7, 1, swap('not: wanna', 285))],
      ['Are you free on Friday at nine o\'clock?', during(0, .8, note('Are you free on Friday at 9:00 a.m.?', 405))],
      ['Thank you, she adds, and she signs her full name.', during(.1, .7, note('Thank you.  Beatriz Lim, Grade 5', 490, 'yellow')), during(.6, 1, swap('not: Bea', 490))],
      ['The words are still short and clear, but now the nurse feels respected.', during(.2, .9, label('short, clear and respectful', 600, 630, 'green', 58))],
    ] },
  ],
  turn: [
    ['Think of someone whom you would like to thank.', during(0, .7, label('Whom would you like to thank?', 640, 280, 'white', 56))],
    ['Is that reader a friend, or an official?', during(0, .7, label('A friend, or an official?', 640, 400, 'green', 58))],
    ['Choose the greeting and the words that fit.', during(0, .8, label('Choose the words that fit.', 640, 520, 'yellow', 58))],
    1,
  ],
});
