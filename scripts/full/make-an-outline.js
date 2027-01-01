// One idea: in this kind of text the details come first, and the last sentence covers them all. That is the main idea.
// The text about the sun is not in the lesson, its practice or its exam.
const sun = together(blob(ellipse(0, 0, 62, 62), 'yellow', .5), ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return rule([84 * Math.cos(a), 84 * Math.sin(a)], [118 * Math.cos(a), 118 * Math.sin(a)], 'yellow', 8); }));
const TEXT = ['The sun gives us light.', 'It dries our wet clothes.', 'It helps plants grow.', 'The sun helps us every day.'];
/** One layer of the pyramid, from one height to another. */
const layer = (y1, y2, color) => { const half = (y) => 14 + (y - 190) * .5; return shape([[290 - half(y1), y1], [290 + half(y1), y1], [290 + half(y2), y2], [290 - half(y2), y2]], color); };
const sentence = (i, color = 'white') => [TEXT[i], during(0, .9, from(TEXT[i], 90, 200 + i * 85, color, 52))];

lesson({
  boards: [
    { title: 'Make an outline', lines: [
      ['Here is a short text.'],
      sentence(0), sentence(1), sentence(2), sentence(3),
      ['What is every sentence about?', during(.1, .8, at(1000, 260, 1, sun))],
      ['The sun! That is the topic.', during(0, .7, label('Topic: the sun', 610, 620, 'yellow', 64))],
    ] },
    { title: 'The outline', lines: [
      ['Write the topic in a few words.', during(0, .7, from('Topic: the sun', 570, 165, 'green', 52))],
      ['Then list the details, as short notes.'],
      ['Gives light.', during(0, .6, layer(190, 285, 'orange')), during(.2, 1, from('A. gives light', 570, 255, 'orange', 48))],
      ['Dries clothes.', during(0, .6, layer(293, 385, 'pink')), during(.2, 1, from('B. dries clothes', 570, 355, 'pink', 48))],
      ['Helps plants grow.', during(0, .6, layer(393, 485, 'blue')), during(.2, 1, from('C. helps plants grow', 570, 455, 'blue', 48))],
      ['Now look at the last sentence.', during(0, .8, layer(493, 610, 'yellow'))],
      ['The sun helps us every day. It covers all the details!', during(0, .5, from('The sun helps us every day.', 570, 595, 'yellow', 42))],
      ['So it is the main idea, the wide bottom of the pyramid.', during(0, .6, from('Main idea:', 570, 540, 'yellow', 48))],
    ] },
  ],
  turn: [
    ['Read a short text today.', label('Read a short text.', 640, 240, 'white', 56)],
    ['What is the topic?', label('Topic?', 640, 340, 'green', 60)],
    ['Which facts are the details?', label('Details?', 640, 430, 'blue', 60)],
    ['Is there one sentence that covers them all?', during(0, .7, label('Main idea?', 640, 520, 'yellow', 60))],
    1,
  ],
});
