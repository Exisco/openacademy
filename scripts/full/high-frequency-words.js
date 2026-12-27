// One idea: words that look alike differ in the order of their letters, so read every letter and ask if the word makes sense.
// "How" and "who" are used, because the lesson, its practice and its exam use other pairs.
const INKS = { h: 'orange', o: 'green', w: 'blue' };
const word = (letters, x, y, size) => parts([...letters].map((letter) => [letter, INKS[letter.toLowerCase()]]), x, y, size);
const cross = (x, y, s = 42) => inTurn(rule([x, y], [x + s, y + s], 'red', 8), rule([x + s, y], [x, y + s], 'red', 8));
const pointer = (x1, x2, y) => (p) => arrow([x1, y], [x2, y], p, { color: C.yellow, width: 7 });
const page = (x) => shape([[x, 185], [x + 330, 185], [x + 330, 480], [x, 480]], 'white');
const STEPS = [['Look', 'orange'], ['Say', 'green'], ['Cover', 'blue'], ['Write', 'pink'], ['Check', 'yellow']];

lesson({
  boards: [
    { title: 'Words you see often', lines: [
      ['Some words are in almost every story.', during(0, .5, together(page(300), page(645))), during(.4, 1, inTurn(...[['the', 385, 270], ['and', 540, 340], ['you', 400, 420], ['said', 740, 270], ['of', 890, 340], ['they', 760, 420]].map(([w, x, y]) => label(w, x, y, 'yellow', 58))))],
      ['Know them right away,', during(.1, 1, label('Know them right away,', 610, 580, 'white', 52))],
      ['and reading gets easier.', label('and reading gets easier!', 610, 650, 'white', 52)],
    ] },
    { title: 'Look at every letter', lines: [
      ['But some words look alike.', together(...word('how', 330, 290, 170)), together(...word('who', 930, 290, 170))],
      ['This word is how.', pointer(200, 460, 335)],
      ['This word is who.', pointer(800, 1060, 335)],
      ['They have the same letters, in a different order!', during(.1, .6, label('same letters, different order', 630, 415, 'white', 50))],
      ['So read every letter. Then ask,', during(0, .5, label('Does it make sense?', 630, 500, 'yellow', 54))],
      ['does this word make sense here?'],
      ['How is at the door? No!', during(0, .6, from('How is at the door?', 330, 590, 'white', 50)), during(.7, 1, cross(860, 555))],
      ['Who is at the door? Yes!', during(0, .6, from('Who is at the door?', 330, 660, 'white', 50)), during(.7, 1, (p) => check(860, 622, p, { size: 44 }))],
    ] },
  ],
  turn: [
    ['Pick a word that you see often.', label('Pick a word that you see often.', 640, 220, 'white', 50)],
    ...STEPS.map(([step, color], i) => [['Look at it.', 'Say it.', 'Cover it.', 'Write it.', 'Then check it!'][i],
      together(label(`${i + 1}`, 180 + i * 230, 370, color, 60), label(step, 180 + i * 230, 460, color, 60))]),
    1.5,
  ],
});
