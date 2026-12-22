/**
 * Runs a practice exam in the page: one question at a time over the whole window, then
 * the marks and explanations. Answers and marks stay on the device (see device-memory.ts). A
 * finished exam only adds 1 to a total (see ../usage/count.ts). Without
 * this script the page is still a worksheet with a folded answer key.
 */
import { hideRestOfPage } from '../lessons/cover-page';
import { stopListening } from '../lessons/listen';
import { loadProgress, saveMarks, saveProgress, type Progress } from './device-memory';
import { bandFor, countRight, markAnswers } from './marking';
import { count } from '../usage/count';
import { resultOf } from '../usage/format';

const exam = document.querySelector<HTMLElement>('.exam')!;
const id = exam.dataset.exam!;
const byId = <T extends HTMLElement>(name: string) => document.getElementById(name) as T;
const overlay = byId('steps');
const steps = [...exam.querySelectorAll<HTMLElement>('[data-step]')];
const questions = steps.filter((step) => step.matches('.exam-question'));
const key = questions.map((q) => Number(q.dataset.answer));
const choicesOf = (question: HTMLElement) => [...question.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
const next = byId<HTMLButtonElement>('step-next');
const bar = byId<HTMLProgressElement>('step-bar');
const checkStep = questions.length;

const fresh = (): Progress => ({ answers: key.map(() => null), finished: false });
let progress = loadProgress(id, questions.length) ?? fresh();
let current = 0;

const fill = (element: HTMLElement, n: number, total: number) =>
  (element.textContent = element.dataset.text!.replace('{n}', String(n)).replace('{total}', String(total)));

function showStep(index: number) {
  stopListening();
  current = index;
  const checking = index === checkStep;
  steps.forEach((step, i) => step.toggleAttribute('data-current', i === index));
  bar.max = steps.length;
  bar.value = index + 1;
  byId('step-back').style.visibility = index === 0 ? 'hidden' : 'visible';
  next.querySelector<HTMLElement>('[data-next]')!.hidden = checking;
  next.querySelector<HTMLElement>('[data-finish]')!.hidden = !checking;
  if (checking) {
    const complete = !progress.answers.includes(null);
    byId('all-answered').hidden = !complete;
    byId('skipped').hidden = complete;
    for (const button of exam.querySelectorAll<HTMLButtonElement>('[data-go]'))
      button.hidden = progress.answers[Number(button.dataset.go)] !== null;
  }
  byId('step-scroll').scrollTop = 0;
  steps[index].querySelector('h2')!.focus({ preventScroll: true });
}

function setCovering(covering: boolean) {
  stopListening();
  if (covering) {
    exam.dataset.mode = 'steps';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
  } else {
    delete exam.dataset.mode;
    overlay.removeAttribute('role');
    overlay.removeAttribute('aria-modal');
  }
  hideRestOfPage(overlay, covering);
}

/** Puts the saved answers on the page, and the marks once the exam is finished. */
function render() {
  const { answers, finished } = progress;
  const results = markAnswers(answers, key);
  const started = answers.some((a) => a !== null);
  exam.dataset.state = finished ? 'done' : 'ready';
  byId('exam-start').hidden = finished;
  byId('marks').hidden = !finished;
  byId('restart').hidden = !started;
  byId('start').querySelector<HTMLElement>('[data-fresh]')!.hidden = started;
  byId('start').querySelector<HTMLElement>('[data-resume]')!.hidden = !started;
  questions.forEach((question, i) => {
    if (finished) question.dataset.result = results[i];
    else delete question.dataset.result;
    choicesOf(question).forEach((choice, c) => {
      choice.checked = answers[i] === c;
      choice.disabled = finished;
    });
  });
  if (!finished) return;

  const right = countRight(results);
  fill(byId('score'), right, key.length);
  exam.querySelectorAll('.exam-tally li').forEach((mark, i) => mark.toggleAttribute('data-earned', i < right));
  for (const message of exam.querySelectorAll<HTMLElement>('[data-band]'))
    message.hidden = message.dataset.band !== bandFor(right, key.length);
  for (const topic of exam.querySelectorAll<HTMLElement>('[data-topic]')) {
    const own = results.filter((_, i) => questions[i].dataset.plan === topic.dataset.topic);
    fill(topic.querySelector<HTMLElement>('[data-topic-marks]')!, countRight(own), own.length);
  }
}

function open() {
  setCovering(true);
  const firstUnanswered = progress.answers.indexOf(null);
  showStep(current || (firstUnanswered < 0 ? checkStep : firstUnanswered));
}

/** Its own history entry, so a phone's Back button leaves the questions but stays on this page. */
function openFromButton() {
  history.pushState({ exam: true }, '');
  open();
}

function leaveQuestions() {
  setCovering(false);
  render();
  if (progress.finished) {
    scrollTo(0, 0);
    byId('marks-title').focus();
  } else byId('start').focus();
}

function close() {
  leaveQuestions();
  if (history.state?.exam) history.back();
}

function finish() {
  progress.finished = true;
  saveProgress(id, progress);
  const right = countRight(markAnswers(progress.answers, key));
  saveMarks(id, { right, total: key.length });
  // Someone who only looked, and answered nothing, hasn't taken the exam.
  if (progress.answers.some((a) => a !== null)) count('exam', id, resultOf(right, key.length));
  close();
}

function startAgain() {
  progress = fresh();
  current = 0;
  saveProgress(id, null);
  render();
  openFromButton();
}

questions.forEach((question, i) =>
  question.addEventListener('change', (event) => {
    progress.answers[i] = Number((event.target as HTMLInputElement).value);
    saveProgress(id, progress);
  }),
);
byId('start').addEventListener('click', openFromButton);
byId('restart').addEventListener('click', startAgain);
byId('again').addEventListener('click', startAgain);
byId('step-close').addEventListener('click', close);
byId('step-back').addEventListener('click', () => showStep(current - 1));
next.addEventListener('click', () => (current === checkStep ? finish() : showStep(current + 1)));
for (const button of exam.querySelectorAll<HTMLButtonElement>('[data-go]'))
  button.addEventListener('click', () => showStep(Number(button.dataset.go)));
addEventListener('popstate', () => {
  if (history.state?.exam && !progress.finished) open();
  else if (exam.dataset.mode === 'steps') leaveQuestions();
});
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && exam.dataset.mode === 'steps') close();
});

// The marks sit at the top of the page, so never return to an old scroll position.
history.scrollRestoration = 'manual';
render();
if (history.state?.exam && !progress.finished) open();

const answers = exam.querySelector<HTMLDetailsElement>('.answers')!;
addEventListener('beforeprint', () => (answers.open = true));
addEventListener('afterprint', () => (answers.open = false));
document.getElementById('print')?.addEventListener('click', () => print());
