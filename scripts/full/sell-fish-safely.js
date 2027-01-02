// The lesson's own Aling Nena and Paolo. The voice says only Nena, because it speaks English. One idea: cold, clean and honest.
// How much ice, the price, the signs of fresh fish and the order of the steps in the practice are left for the lesson.
const fish = (color) => together(blob(ellipse(0, 0, 46, 22), color, .4), shape([[43, 0], [72, -20], [72, 20]], color), trail(ellipse(-24, -5, 2, 3), 'white', 5));
const stall = inTurn(shape([[-170, -150], [170, -150], [200, -90], [-200, -90]], 'green'), together(rule([-170, -90], [-170, 120], 'white', 7), rule([170, -90], [170, 120], 'white', 7)), shape([[-190, 20], [190, 20], [190, 62], [-190, 62]], 'orange'));
const icy = together(...[-140, -88, -36, 16, 68, 120].map((x) => blob([[x - 20, -4], [x + 14, -10], [x + 20, 14], [x - 16, 16], [x - 20, -4]], 'blue', .6)));
const scale = inTurn(trail(ellipse(0, 52, 84, 84), 'white', 7), trail([[-86, -62], [86, -62]], 'white', 9), rule([0, -62], [0, -32], 'white', 7), rule([0, 72], [0, 28], 'red', 8));
const does = (words, i, color) => from(words, 560, 200 + i * 105, color, 50);
const part = (words, y, color) => from(words, 300, y, color, 50);
const bill = together(shape([[-60, -30], [60, -30], [60, 30], [-60, 30]], 'green'), trail(ellipse(0, 0, 17, 17), 'green', 5));

lesson({
  boards: [
    { title: 'Before the first buyer comes', lines: [
      ['At six in the morning, Nena and her son Paolo open their fish stall.', during(0, .8, at(290, 370, 1.1, stall)), during(.5, 1, label('Aling Nena and Paolo', 290, 570, 'white', 46))],
      ['They wash the table, the trays, the scale and their hands, because old fish juice has germs.', during(.1, .7, does('Wash everything.', 0, 'yellow'))],
      ['They pack the fish in clean crushed ice, because cold keeps it fresh for longer.', during(0, .4, at(290, 376, 1.1, icy)), during(.3, .6, together(at(200, 350, .8, fish('pink')), at(370, 350, .8, fish('pink')))), during(.4, .9, does('Pack it in clean ice.', 1, 'blue'))],
      ['They take out any fish that smells bad, because spoiled fish can make people sick.', during(.1, .7, does('Take out bad fish.', 2, 'pink'))],
    ] },
    { title: 'While they sell', lines: [
      ['The fish stays on ice, in the shade and under a cover, so that flies stay away.', during(0, .4, together(at(160, 200, .85, fish('pink')), trail(ellipse(165, 215, 105, 85, 180, 360), 'green', 6), rule([60, 232], [270, 232], 'blue', 12))), during(.3, .9, part('on ice, in the shade, covered', 215, 'blue'))],
      ['Nena handles the fish and Paolo takes the money, because money carries germs.', during(0, .4, at(160, 335, 1, bill)), during(.3, .9, part('one for fish, one for money', 350, 'green'))],
      ['Before they weigh, the scale must point to zero, so that buyers pay only for the fish.', during(0, .4, at(160, 490, .8, scale)), during(.2, .5, label('0', 160, 502, 'yellow', 38)), during(.4, .9, part('The scale starts at 0.', 500, 'orange'))],
      ['Cold, clean and honest. That is how good sellers work.', during(.1, .8, label('cold, clean, honest', 640, 655, 'yellow', 64))],
    ] },
  ],
  turn: [
    ['Next time you are at a market, look at a fish stall.', during(0, .7, label('Look at a fish stall.', 640, 280, 'white', 60))],
    ['Is it cold, clean and honest?', during(0, .8, label('Cold? Clean? Honest?', 640, 400, 'green', 62))],
    ['What is one thing that the seller does well?', during(0, .8, label('What does the seller do well?', 640, 520, 'yellow', 58))],
    1,
  ],
});
