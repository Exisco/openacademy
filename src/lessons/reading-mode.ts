/**
 * Lets a child read the whole page, or one part at a time over the whole window.
 * The page arrives as the full page and works without this script; both modes show
 * the same words.
 */
import { hideRestOfPage } from './cover-page';
import { closedSteps, openedStep } from './listen';
import { rememberLesson } from '../exams/device-memory';
import { countLesson } from '../usage/count';

const article = document.querySelector<HTMLElement>('.lesson')!;
const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const overlay = byId('steps');
const steps = [...article.querySelectorAll<HTMLElement>('[data-step]:is(section)')];
const modeButtons = [...article.querySelectorAll<HTMLButtonElement>('[data-set-mode]')];
const count = byId('step-count');
const bar = byId<HTMLProgressElement>('step-bar');
const back = byId<HTMLButtonElement>('step-back');
const next = byId<HTMLButtonElement>('step-next');
const again = byId<HTMLButtonElement>('step-again');
const done = byId<HTMLButtonElement>('step-done');
const memory = 'reading-mode';
type Mode = 'full' | 'steps';
let current = 0;
/** How far this try has been counted. A try goes on when the steps are closed and opened again. */
let counted: 'nothing' | 'started' | 'finished' = 'nothing';

function countStep(last: boolean) {
  const lesson = article.dataset.lesson!;
  if (counted === 'nothing') {
    counted = 'started';
    countLesson(lesson, 'started');
  }
  if (last && counted === 'started') {
    counted = 'finished';
    countLesson(lesson, 'finished');
    rememberLesson(lesson, 'finished');
  }
}

function startAgain() {
  counted = 'nothing';
  showStep(0);
}

function showStep(index: number) {
  current = index;
  steps.forEach((step, i) => step.toggleAttribute('data-current', i === index));
  const last = index === steps.length - 1;
  article.toggleAttribute('data-last-step', last);
  count.textContent = `${count.dataset.step} ${index + 1} ${count.dataset.of} ${steps.length}`;
  bar.max = steps.length;
  bar.value = index + 1;
  back.style.visibility = index === 0 ? 'hidden' : 'visible';
  next.hidden = last;
  again.hidden = done.hidden = !last;
  byId('step-scroll').scrollTop = 0;
  steps[index].querySelector('h2')!.focus({ preventScroll: true });
  openedStep(steps[index]);
  countStep(last);
}

function setMode(mode: Mode) {
  const opening = mode === 'steps';
  if (article.dataset.mode === mode) return;
  article.dataset.mode = mode;
  for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.setMode === mode));
  hideRestOfPage(overlay, opening);
  if (opening) {
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    // Reopening goes on from the same step, in case a child closed it by accident.
    if (current === steps.length - 1) startAgain();
    else showStep(current);
  } else {
    closedSteps();
    overlay.setAttribute('role', 'group');
    overlay.removeAttribute('aria-modal');
    modeButtons.find((button) => button.dataset.setMode === 'steps')!.focus({ preventScroll: true });
  }
}

function choose(mode: Mode) {
  setMode(mode);
  try {
    localStorage.setItem(memory, mode);
  } catch {
    // Not remembered, but the choice still works on this page.
  }
}

function close() {
  choose('full');
  if (history.state?.steps) history.back();
}

// pageshow also runs when a phone's Back button returns to a page it kept.
addEventListener('pageshow', () => rememberLesson(article.dataset.lesson!, 'opened'));

byId('modes').hidden = false;
let remembered: string | null = null;
try {
  remembered = localStorage.getItem(memory);
} catch {
  // Storage may be blocked. The full page is the default.
}
if (remembered === 'steps') setMode('steps');

for (const button of modeButtons)
  button.addEventListener('click', () => {
    if (button.dataset.setMode !== 'steps') return;
    // Its own history entry, so a phone's Back button closes the steps and stays on the lesson.
    history.pushState({ steps: true }, '');
    choose('steps');
  });
addEventListener('popstate', () => choose(history.state?.steps ? 'steps' : 'full'));
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && article.dataset.mode === 'steps') close();
});
byId('step-close').addEventListener('click', close);
done.addEventListener('click', close);
again.addEventListener('click', startAgain);
back.addEventListener('click', () => showStep(current - 1));
next.addEventListener('click', () => showStep(current + 1));

// Answers stay folded on screen but must appear on paper.
const answers = article.querySelector<HTMLDetailsElement>('.answers')!;
let wasOpen = false;
addEventListener('beforeprint', () => {
  wasOpen = answers.open;
  answers.open = true;
});
addEventListener('afterprint', () => {
  answers.open = wasOpen;
  delete article.dataset.print;
});
document.getElementById('print')?.addEventListener('click', () => print());
/** Only the story book, to copy for children without a phone or computer. */
document.getElementById('print-story')?.addEventListener('click', () => {
  article.dataset.print = 'story';
  print();
});
