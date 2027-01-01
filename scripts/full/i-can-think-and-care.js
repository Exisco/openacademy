// One idea: the lesson's four steps, used once. Jessa and Mr. Cruz are new. Gelo and Amira's story is left for the child to read, because the practice asks about it.
const mango = blob(along('M-20 4C-22 -18 4 -26 18 -10C30 4 16 24 -2 22C-14 20 -20 14 -20 4Z'), 'yellow', .8);
const bag = inTurn(trail(along('M-44 -40H44L52 50L20 44L6 60L-12 42L-52 50Z'), 'orange', 7), trail(along('M-20 -40C-20 -76 20 -76 20 -40'), 'orange', 6));
const heart = blob(along('M0 40C-74 -10 -40 -60 0 -26C40 -60 74 -10 0 40'), 'pink', .7);
const step = (word, words, i, color) => together(during(0, .35, from(word, 80, 190 + i * 92, color, 58)), during(.3, .95, from(words, 330, 190 + i * 92, 'white', 48)));

lesson({
  boards: [
    { title: 'Late for the game', lines: [
      ['Jessa is running to her game. She is late!', during(0, .6, at(220, 300, 1.2, someone('pink', { hair: 'bunches' }))), during(.5, .9, label('Jessa', 220, 600, 'pink', 50))],
      ['Then Mr. Cruz drops his bag. His mangoes roll everywhere!', during(0, .4, at(900, 300, 1.2, someone('blue', { hair: 'gray' }))), during(.2, .5, label('Mr. Cruz', 900, 600, 'blue', 50)), during(.4, .6, at(730, 470, 1, bag)), during(.6, 1, inTurn(...[[640, 540], [560, 500], [490, 545], [410, 510]].map(([x, y]) => at(x, y, 1.1, mango))))],
      ['Should she run on, or help? She can choose.', during(.1, .8, label('Run on, or help?', 560, 250, 'yellow', 52))],
    ] },
    { title: 'Stop, think, feel, choose', lines: [
      ['Stop. Jessa takes one slow breath.', step('Stop', 'one slow breath', 0, 'orange')],
      ['Think. If she runs on, he must pick up everything alone.', step('Think', 'He must do it alone.', 1, 'blue')],
      ['Feel. If they were her mangoes, she would want help too.', step('Feel', 'I would want help too.', 2, 'pink')],
      ['Choose. She helps him first, and then she runs to her game.', step('Choose', 'Help, then play!', 3, 'green')],
      ['People can think before they act, and understand how others feel.', during(.1, .8, at(1060, 300, 1.5, heart))],
      ['Every person has this gift, and so do you!', during(.1, .8, label('You have this gift too!', 600, 620, 'yellow', 58))],
    ] },
  ],
  turn: [
    ['Think of a choice that you made today.', during(0, .7, label('Think of a choice you made today.', 640, 280, 'white', 56))],
    ['How did it make someone feel?', during(0, .7, label('How did it make someone feel?', 640, 400, 'pink', 56))],
    1.5,
    ['Next time, stop, think, feel, and choose!', during(0, .8, label('Stop, think, feel, choose!', 640, 520, 'yellow', 60))],
    1,
  ],
});
