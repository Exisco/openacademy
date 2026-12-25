/** Shows this device's latest marks on exam cards, and lets a family clear them and the list of lessons read. */
import type { SiteLanguage } from '../curriculum/levels';
import { clearMemory, hasMemory, loadMarks } from './device-memory';

const labels = [...document.querySelectorAll<HTMLElement>('[data-marks-for]')];
const lastTime = {
  en: (right: number, total: number) => `Last time: ${right} out of ${total}`,
  fil: (right: number, total: number) => `Huling marka: ${right} sa ${total}`,
  ceb: (right: number, total: number) => `Katapusang iskor: ${right} sa ${total}`,
}[document.documentElement.lang as SiteLanguage];
const clear = document.getElementById('clear-marks');

function show() {
  const saved = loadMarks();
  for (const label of labels) {
    const marks = saved[label.dataset.marksFor!];
    label.hidden = !marks;
    if (marks) label.textContent = lastTime(marks.right, marks.total);
  }
  if (clear) clear.hidden = !hasMemory();
}
clear?.querySelector('button')!.addEventListener('click', () => {
  clearMemory();
  show();
  // The button is gone now, so say what happened where the reader was.
  const cleared = document.getElementById('marks-cleared')!;
  cleared.hidden = false;
  cleared.focus();
});
// pageshow also runs when a phone's Back button returns to a page it kept.
addEventListener('pageshow', show);
