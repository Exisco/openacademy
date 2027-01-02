// One idea: the words outside the quotation marks show who tells the story. Liza and her umbrella are new; the lesson has Nilo's cap.
// The narrator who knows everything is left for the lesson.
const told = (list, y) => together(...parts(list, 430, y, 50));
const row = (list, tag, y, color) => together(during(0, .45, told(list, y)), during(.6, 1, from(tag, 860, y, color, 50)));
const umbrella = inTurn(blob(along('M-90 0C-90 -110 90 -110 90 0C70 -18 46 -18 30 0C14 -18 -14 -18 -30 0C-46 -18 -70 -18 -90 0'), 'pink', .5), trail(along('M0 -82V-96M0 -8V84C0 108 34 108 34 84'), 'white', 7));
const wind = together(...[0, 34, 68].map((y, i) => trail(along(`M${i * 14} ${y}C40 ${y - 22} 70 ${y + 20} ${120 + i * 10} ${y - 4}`), 'blue', 6)));
const TALK = '“I am wet!”', REST = ' said Liza.';
/** Where the two parts of that line start and end on the board, in the board's own font. */
const ends = () => { g.save(); g.font = `bold 76px ${FONT}`; const [a, b] = [TALK, REST].map((words) => g.measureText(words).width); g.restore(); return [600 - (a + b) / 2, 600 + (a - b) / 2, 600 + (a + b) / 2]; };
const covered = (p) => { const [a, b] = ends(); tint([[a - 6, 178], [b + 4, 178], [b + 4, 276], [a - 6, 276]], 'blue', p); };
const underlined = (p) => { const [, b, c] = ends(); rule([b + 24, 275], [c, 275], 'orange', 8)(p); };

lesson({
  boards: [
    { title: 'One windy day, told in three ways', lines: [
      ['The one who tells a story is called the narrator.', during(0, .4, at(330, 210, .9, umbrella)), during(.3, .6, at(130, 190, 1, wind)), during(.4, 1, label('the narrator tells the story', 800, 215, 'white', 46))],
      ['I held my umbrella. The narrator is in the story. That is first person.', row([['I', 'yellow'], [' held ', 'white'], ['my', 'yellow'], [' umbrella.', 'white']], 'first person', 390, 'yellow')],
      ['You held your umbrella. The narrator talks to you. That is second person.', row([['You', 'green'], [' held ', 'white'], ['your', 'green'], [' umbrella.', 'white']], 'second person', 500, 'green')],
      ['Liza held her umbrella. The narrator is outside the story. That is third person.', row([['Liza', 'orange'], [' held ', 'white'], ['her', 'orange'], [' umbrella.', 'white']], 'third person', 610, 'orange')],
    ] },
    { title: 'Careful! Someone is talking', lines: [
      ['Now look. I am wet, said Liza.', during(.2, 1, together(...parts([[TALK, 'yellow'], [REST, 'white']], 600, 250, 76)))],
      ['There is an I. But it is inside quotation marks, so Liza is talking, not the narrator.', during(.3, .8, label("Liza's words", 440, 350, 'yellow', 50))],
      ['Cover her words. Only, said Liza, is left.', during(0, .4, covered), during(.5, 1, underlined)],
      ['This narrator is outside the story, so it is third person.', during(.3, 1, label('third person', 800, 350, 'orange', 54))],
      ['First cover the talking, and then look for clue words.', during(.1, .5, label('1. Cover the talking.', 600, 500, 'white', 56)), during(.5, 1, label('2. Look for clue words.', 600, 600, 'white', 56))],
    ] },
  ],
  turn: [
    ['Open a story that you like.', during(0, .8, label('Open a story you like.', 640, 280, 'white', 60))],
    ['Read a few lines, and cover the talking.', during(0, .8, label('Cover the talking.', 640, 400, 'green', 60))],
    ['Who is telling the story?', during(0, .8, label('Who is telling the story?', 640, 520, 'yellow', 62))],
    1.5,
  ],
});
