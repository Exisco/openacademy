/**
 * Lets a child read the whole page, or one part at a time over the whole window.
 * The page arrives as the full page and works without this script; both modes show
 * the same words.
 */
import { stopListening } from './listen';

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

function showStep(index: number) {
  stopListening();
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
}

/** While the steps cover the page, nothing behind them can be tapped, tabbed to or read out. */
function hideRestOfPage(hide: boolean) {
  for (let node: HTMLElement = overlay; node !== document.body; node = node.parentElement!)
    for (const other of node.parentElement!.children)
      if (other !== node && other instanceof HTMLElement) other.inert = hide;
}

function setMode(mode: Mode) {
  const opening = mode === 'steps';
  if (article.dataset.mode === mode) return;
  stopListening();
  article.dataset.mode = mode;
  for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.setMode === mode));
  hideRestOfPage(opening);
  if (opening) {
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    // Reopening goes on from the same step, in case a child closed it by accident.
    showStep(current === steps.length - 1 ? 0 : current);
  } else {
    overlay.removeAttribute('role');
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
again.addEventListener('click', () => showStep(0));
back.addEventListener('click', () => showStep(current - 1));
next.addEventListener('click', () => showStep(current + 1));

// Answers stay folded on screen but must appear on paper.
const answers = article.querySelector<HTMLDetailsElement>('.answers')!;
let wasOpen = false;
addEventListener('beforeprint', () => {
  wasOpen = answers.open;
  answers.open = true;
});
addEventListener('afterprint', () => (answers.open = wasOpen));
document.getElementById('print')?.addEventListener('click', () => print());
