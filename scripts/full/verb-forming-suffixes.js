// One idea: a suffix can turn a word into a verb that means "make" or "become".
// Thick, intense, final and valid are not in the lesson, its practice or its exam.
const pot = inTurn(
  trail(along('M-120 -40V50Q-120 90 -80 90H80Q120 90 120 50V-40'), 'white', 8), rule([-145, -40], [145, -40], 'white', 8),
  trail(along('M-96 -10q24 -14 48 0t48 0t48 0t48 0'), 'orange', 8),
  together(...[-50, 0, 50].map((x) => trail(along(`M${x} -64C${x - 22} -88 ${x + 22} -104 ${x} -130`), 'white', 5))),
);
const line4 = (y, base, end, whole, means, color) => [
  during(0, .3, from(base, 70, y, 'white', 52)), during(.25, .45, from(`+ ${end}`, 290, y, color, 52)), during(.4, .7, from(whole, 540, y, color, 56)), during(.7, 1, from(means, 850, y, 'white', 46)),
];

lesson({
  boards: [
    { title: 'Turn words into verbs', lines: [
      ['Nanay wants a thick soup, but this one is thin.', during(.1, .9, at(250, 330, 1.2, pot))],
      ['So she adds a little flour, to thicken it.', during(.2, .9, together(...parts([['thick', 'white'], ['en', 'orange']], 800, 300, 120)))],
      ['Thick describes the soup.', during(0, .7, label('thick: describes the soup', 800, 420, 'white', 48))],
      ['Thicken is a verb. It tells what she does: she makes the soup thick.', during(0, .5, label('thicken: make thick', 800, 500, 'orange', 48))],
      ['The letters at the end made the difference.', during(.1, .7, rule([905, 325], [1005, 325], 'yellow', 8))],
      ['A group of letters added to the end of a word is called a suffix.', during(.5, 1, label('suffix: letters added to the end', 600, 640, 'yellow', 52))],
    ] },
    { title: 'Four suffixes that make verbs', lines: [
      ['Four suffixes often turn a word into a verb. You have just met the first.', during(.5, 1, together(...line4(200, 'thick', '-en', 'thicken', 'make thick', 'orange')))],
      ['Intense means very strong. Drop the e, and intensify means make stronger.', ...line4(310, 'intense', '-ify', 'intensify', 'make stronger', 'pink')],
      ['When a plan is final, somebody has finalized it.', ...line4(420, 'final', '-ize', 'finalize', 'make final', 'green')],
      ['And to validate a ticket is to make it valid, so that you can use it.', ...line4(530, 'valid', '-ate', 'validate', 'make valid', 'blue')],
      ['So look for the word inside the verb. Then think of make, or become.', during(.1, .9, label('Look inside, then think "make" or "become".', 590, 650, 'yellow', 50))],
    ] },
  ],
  turn: [
    ['Look for a verb with one of these endings in something you read today.', during(0, .4, label('-en   -ify   -ize   -ate', 640, 260, 'orange', 72))],
    ['Which word is inside it?', during(0, .8, label('Which word is inside it?', 640, 400, 'white', 58))],
    ['What does the whole verb mean?', during(0, .8, label('What does the verb mean?', 640, 510, 'white', 58))],
    2,
  ],
});
