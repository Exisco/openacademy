/**
 * Lets a child read the whole page, or one step at a time over the whole window.
 * A step is one part of the lesson, or one worked example.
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
type Step = { section: HTMLElement; example?: HTMLElement[] };
const steps: Step[] = [...article.querySelectorAll<HTMLElement>('[data-step]:is(section)')].flatMap((section): Step[] => {
  const examples = section.hasAttribute('data-examples') ? examplesIn(section) : [];
  return examples.length ? examples.map((example) => ({ section, example })) : [{ section }];
});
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

/** Each heading starts an example. Words before the first heading go with the first example. */
function examplesIn(section: HTMLElement): HTMLElement[][] {
  const examples: HTMLElement[][] = [];
  let before: HTMLElement[] = [];
  for (const block of section.querySelector('.lesson-text')!.children as HTMLCollectionOf<HTMLElement>) {
    if (block.matches('h3')) {
      block.tabIndex = -1;
      examples.push([...before, block]);
      before = [];
    } else (examples.at(-1) ?? before).push(block);
  }
  return examples;
}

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
  const { section, example } = steps[index];
  for (const step of steps) {
    step.section.toggleAttribute('data-current', step.section === section);
    step.example?.forEach((block) => block.toggleAttribute('data-other-example', step.example !== example));
  }
  const last = index === steps.length - 1;
  article.toggleAttribute('data-last-step', last);
  count.textContent = `${count.dataset.step} ${index + 1} ${count.dataset.of} ${steps.length}`;
  bar.max = steps.length;
  bar.value = index + 1;
  back.style.visibility = index === 0 ? 'hidden' : 'visible';
  next.hidden = last;
  again.hidden = done.hidden = !last;
  byId('step-scroll').scrollTop = 0;
  // The part's heading stays the same from one example to the next, so a screen reader would say nothing new.
  const heading = example?.find((block) => block.matches('h3')) ?? section.querySelector('h2')!;
  heading.focus({ preventScroll: true });
  openedStep(section);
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
  if (article.dataset.mode !== 'steps') return;
  if (event.key === 'Escape') return close();
  // Holding a key down must not race through the lesson, and Alt with an arrow is the browser's own Back.
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  // In a wide table, the arrows scroll the table.
  if ((event.target as Element).closest('.table-scroll')) return;
  if (event.key === 'ArrowLeft' && current > 0) showStep(current - 1);
  if (event.key === 'ArrowRight' && current < steps.length - 1) showStep(current + 1);
});
byId('step-close').addEventListener('click', close);
done.addEventListener('click', close);
again.addEventListener('click', startAgain);
// "Go further" is on the full page, after the steps.
document.getElementById('step-further')?.addEventListener('click', (event) => {
  event.preventDefault();
  const show = () => {
    const heading = document.querySelector<HTMLElement>('#go-further h2')!;
    heading.focus({ preventScroll: true });
    heading.closest('section')!.scrollIntoView();
  };
  // Going back restores the old scroll position, so scroll after that.
  if (history.state?.steps) addEventListener('popstate', () => requestAnimationFrame(() => requestAnimationFrame(show)), { once: true });
  close();
  if (!history.state?.steps) show();
});
back.addEventListener('click', () => showStep(current - 1));
next.addEventListener('click', () => showStep(current + 1));

// Answers stay folded on screen but must appear on paper.
const answers = [...article.querySelectorAll<HTMLDetailsElement>('.answers')];
let wereOpen: boolean[] = [];
addEventListener('beforeprint', () => {
  wereOpen = answers.map((each) => each.open);
  for (const each of answers) each.open = true;
});
addEventListener('afterprint', () => {
  answers.forEach((each, i) => (each.open = wereOpen[i]));
  delete article.dataset.print;
});
document.getElementById('print')?.addEventListener('click', () => print());
/** Only the story book, to copy for children without a phone or computer. */
document.getElementById('print-story')?.addEventListener('click', () => {
  article.dataset.print = 'story';
  print();
});
