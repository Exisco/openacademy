// People often say "eleven at night", so A is the first guess. The lesson, its practice and its exam don't ask about these two times.
const show = (time, night, said) => (p, color) => {
  card(180, 34, 390, 140, 26, '#0c1b33'); text(time, 375, 138, 104, '#7dffb0', 350);
  if (p < .3) return;
  g.save(); g.translate(214, 226);
  if (night) inked('M10 -28C-34 -26 -34 26 10 28C-10 14 -10 -14 10 -28Z', '#ffd23e', 5);
  else { for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); sketch('M0 -24V-32', '#d98a00', 6); } disc(0, 0, 17, '#ffb900'); }
  g.restore();
  text(said, 410, 242, 46, color, 330);
};

puzzle({
  question: 'Which one is at night?',
  hint: 'Both are twenty-four-hour clocks. A, or B?',
  a: show('11:00', false, 'before noon'),
  b: show('23:00', true, 'near midnight'),
  why: ['On this clock, eleven comes only in the morning.', 'Twenty-three is the last hour before midnight.'],
  thinking: 'Noon is 12:00',
  answer: 'B', reply: "It's B.",
  tip: 'After noon, a twenty-four-hour clock goes on to thirteen.', remember: '12, 13, 14 ...',
});
