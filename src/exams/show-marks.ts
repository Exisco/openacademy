/** Shows this device's latest marks on exam cards, and lets a family clear them. */
import { clearMarks, loadMarks } from './device-memory';

const labels = [...document.querySelectorAll<HTMLElement>('[data-marks-for]')];
const inFilipino = document.documentElement.lang === 'fil';
const clear = document.getElementById('clear-marks');

function show() {
  const saved = loadMarks();
  for (const label of labels) {
    const marks = saved[label.dataset.marksFor!];
    label.hidden = !marks;
    if (marks) label.textContent = inFilipino ? `Huling marka: ${marks.right} sa ${marks.total}` : `Last time: ${marks.right} out of ${marks.total}`;
  }
  if (clear) clear.hidden = !Object.keys(saved).length;
}
clear?.querySelector('button')!.addEventListener('click', () => {
  clearMarks();
  show();
  // The button is gone now, so say what happened where the reader was.
  const cleared = document.getElementById('marks-cleared')!;
  cleared.hidden = false;
  cleared.focus();
});
// pageshow also runs when a phone's Back button returns to a page it kept.
addEventListener('pageshow', show);
