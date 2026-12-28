// One idea: the short hand tells the hour, and the long hand tells the minutes.
// 7:00, 4:15, 10:30, 11:45 and 2:15 are not clocks in the lesson, its practice or its exam.
const tip = (x, y, long, turn) => [x + long * Math.sin(turn * 2 * Math.PI), y - long * Math.cos(turn * 2 * Math.PI)];
const dial = (x, y, r, size) => together(
  during(0, .6, trail(ellipse(x, y, r, r, -90, 270), 'white', 7)),
  ...Array.from({ length: 12 }, (_, i) => { const [u, v] = tip(x, y, r * .81, (i + 1) / 12); return during(.3 + i * .04, .5 + i * .04, label(String(i + 1), u, v + size * .34, 'white', size)); }),
);
const shortHand = (x, y, r, hour, minute) => rule([x, y], tip(x, y, r * .42, (hour + minute / 60) / 12), 'orange', 13);
const longHand = (x, y, r, minute) => rule([x, y], tip(x, y, r * .64, minute / 60), 'blue', 8);
const BIG = [350, 380, 235], SMALL = [[230, 'quarter past 4', '4:15', 4, 15], [640, 'half past 10', '10:30', 10, 30], [1045, 'quarter to 12', '11:45', 11, 45]];
const whole = ([x, , , hour, minute]) => together(during(0, .5, dial(x, 285, 152, 36)), during(.4, .7, longHand(x, 285, 152, minute)), during(.6, .9, shortHand(x, 285, 152, hour, minute)));
const words = ([x, said, written]) => together(during(0, .5, label(said, x, 510, 'white', 46)), during(.5, 1, label(written, x, 580, 'yellow', 64)));

lesson({
  boards: [
    { title: 'Tell the time', lines: [
      ['A clock has two hands.', during(0, .7, dial(...BIG, 46)), during(.7, 1, together(shortHand(...BIG, 7, 0), longHand(...BIG, 0)))],
      ['The short hand tells the hour.', during(0, .7, from('short hand: the hour', 680, 260, 'orange', 50))],
      ['The long hand tells the minutes.', during(0, .7, from('long hand: the minutes', 680, 340, 'blue', 50))],
      ['Here, the long hand is on twelve,', trail(ellipse(350, 190, 34, 34), 'blue', 5)],
      ['and the short hand is on seven.', trail(ellipse(...tip(...BIG.slice(0, 2), 190, 7 / 12), 34, 34), 'orange', 5)],
      ["It is seven o'clock!", during(0, .7, label('7:00', 870, 500, 'yellow', 110))],
    ] },
    { title: 'Look at the long hand first', lines: [
      ['Is the long hand on three? It is quarter past.', whole(SMALL[0])],
      ['The short hand has just passed four. Quarter past four!', words(SMALL[0])],
      ['Is it on six? It is half past.', whole(SMALL[1])],
      ['The short hand has passed ten. Half past ten!', words(SMALL[1])],
      ['Is it on nine? It is quarter to the next hour.', whole(SMALL[2])],
      ['The short hand is almost on twelve. Quarter to twelve!', words(SMALL[2])],
    ] },
  ],
  turn: [
    ['What time is it?', together(during(0, .6, dial(640, 340, 165, 38)), during(.5, .8, longHand(640, 340, 165, 15)), during(.7, 1, shortHand(640, 340, 165, 2, 15)))],
    ['Look at the long hand, then the short hand.'],
    3,
    ['Quarter past two. Great job!', during(0, .6, label('2:15, quarter past 2', 610, 610, 'yellow', 64))],
  ],
});
