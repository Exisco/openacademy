/**
 * Runs a practice exam in the page: draws questions from the pool, asks them one at a time
 * over the whole window, then shows the marks and explanations. The device remembers answers and
 * marks (see device-memory.ts). A finished exam is also sent to be added to totals (see ../usage/results.ts).
 * Without this script the page is still a worksheet of the whole pool with a folded answer key.
 */
import { hideRestOfPage } from '../lessons/cover-page';
import { closedSteps, openedStep } from '../lessons/listen';
import { countAsSeen, lessonSince, loadMarks, loadProgress, loadTimesSeen, saveMarks, saveProgress, type Progress } from './device-memory';
import { draw, drawExam } from './drawing';
import { bandFor, countRight, markAnswers } from './marking';
import { sendTry } from '../usage/count';
import { beforeOf } from '../usage/results';

const exam = document.querySelector<HTMLElement>('.exam')!;
const id = exam.dataset.exam!;
const byId = <T extends HTMLElement>(name: string) => document.getElementById(name) as T;
const all = <T extends HTMLElement = HTMLElement>(selector: string) => [...exam.querySelectorAll<T>(selector)];
const overlay = byId('steps');
const pool = all('.exam-question');
const key = pool.map((q) => Number(q.dataset.answer));
const hard = pool.map((q) => q.dataset.level === 'hard');
const keyItems = all('.exam-key .answers > ol > li');
const topics = all('[data-topic]');
/** The pool's places, grouped by concept. */
const concepts = topics.map((_, c) => pool.flatMap((q, i) => (Number(q.dataset.concept) === c ? [i] : [])));
const checkStep = exam.querySelector<HTMLElement>('.exam-check')!;
const next = byId<HTMLButtonElement>('step-next');
const bonus = document.getElementById('bonus');
const checkBonus = bonus?.querySelector<HTMLButtonElement>('#check-bonus');
const bar = byId<HTMLProgressElement>('step-bar');

let progress = loadProgress(id, pool.length, concepts.length);
let current = 0;

const fill = (template: string, n: number, total: number) => template.replace('{n}', String(n)).replace('{total}', String(total));
const choicesOf = (question: HTMLElement) => [...question.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
const conceptName = (concept: number) => topics[concept].querySelector('span')!.textContent!;

/** The questions for one try at the whole exam. */
function drawWhole(): number[] {
  const { each } = exam.dataset;
  return each ? drawExam(concepts, Number(each), loadTimesSeen(id), hard) : pool.map((_, i) => i);
}

function newTry(concept: number | null): Progress {
  const asked = concept === null ? drawWhole() : draw(concepts[concept], Number(exam.dataset.more), loadTimesSeen(id), hard);
  countAsSeen(id, asked);
  return { asked, answers: asked.map(() => null), concept, finished: false };
}

/** Puts these questions first and in order, numbered from 1, and leaves the others out. The printed answer key follows. */
function arrange(asked: number[]) {
  const others = pool.map((_, i) => i).filter((i) => !asked.includes(i));
  [...asked, ...others].forEach((place, i) => {
    const question = pool[place];
    question.querySelector('h2')!.textContent = fill(exam.dataset.question!, i + 1, asked.length);
    question.toggleAttribute('data-left-out', i >= asked.length);
    checkStep.before(question);
    keyItems[place].toggleAttribute('data-left-out', i >= asked.length);
    keyItems[place].parentElement!.append(keyItems[place]);
  });
}

function showStep(index: number) {
  if (!progress) return;
  const { asked, answers } = progress;
  current = index;
  const checking = index === asked.length;
  const step = checking ? checkStep : pool[asked[index]];
  for (const other of [...pool, checkStep]) other.toggleAttribute('data-current', other === step);
  bar.max = asked.length + 1;
  bar.value = index + 1;
  byId('step-back').style.visibility = index === 0 ? 'hidden' : 'visible';
  next.querySelector<HTMLElement>('[data-next]')!.hidden = checking;
  next.querySelector<HTMLElement>('[data-finish]')!.hidden = !checking;
  if (checking) {
    const complete = !answers.includes(null);
    byId('all-answered').hidden = !complete;
    byId('skipped').hidden = complete;
    for (const button of all('[data-go]')) button.hidden = answers[Number(button.dataset.go)] !== null;
  }
  byId('step-scroll').scrollTop = 0;
  step.querySelector('h2')!.focus({ preventScroll: true });
  openedStep(step);
}

function setCovering(covering: boolean) {
  if (covering) {
    exam.dataset.mode = 'steps';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
  } else {
    delete exam.dataset.mode;
    overlay.setAttribute('role', 'group');
    overlay.removeAttribute('aria-modal');
    closedSteps();
  }
  hideRestOfPage(overlay, covering);
}

/** Shows the start of the exam, or the marks once a try is finished. */
function render() {
  const finished = progress?.finished ?? false;
  const started = !finished && (progress?.answers.some((a) => a !== null) ?? false);
  exam.dataset.state = finished ? 'done' : 'ready';
  byId('exam-start').hidden = finished;
  byId('marks').hidden = !finished;
  byId('restart').hidden = !started;
  byId('start').querySelector<HTMLElement>('[data-fresh]')!.hidden = started;
  byId('start').querySelector<HTMLElement>('[data-resume]')!.hidden = !started;
  // The page prints the questions of this try. Before the first one, that is a worksheet with a new mix each time the page opens.
  arrange(progress?.asked ?? drawWhole());
  const results = finished ? markAnswers(progress!.answers, progress!.asked.map((q) => key[q])) : [];
  pool.forEach((question, place) => {
    const i = progress?.asked.indexOf(place) ?? -1;
    if (finished && i >= 0) question.dataset.result = results[i];
    else delete question.dataset.result;
    choicesOf(question).forEach((choice, c) => {
      choice.checked = i >= 0 && progress!.answers[i] === c;
      choice.disabled = finished;
    });
  });
  if (finished) showMarks(progress!, results);
}

function showMarks({ asked, concept }: Progress, results: ReturnType<typeof markAnswers>) {
  const right = countRight(results);
  const score = byId('score');
  score.textContent = fill(score.dataset.text!, right, asked.length);
  all('.exam-tally li').forEach((mark, i) => {
    mark.hidden = i >= asked.length;
    mark.toggleAttribute('data-earned', i < right);
  });
  for (const message of all('[data-band]')) message.hidden = message.dataset.band !== bandFor(right, asked.length);

  const practising = byId('practised');
  practising.hidden = concept === null;
  practising.textContent = concept === null ? '' : conceptName(concept);
  const again = byId('again');
  again.textContent = concept === null ? again.dataset.again! : again.dataset.more!;
  byId('whole').hidden = concept === null;
  byId('topics').hidden = concept !== null;
  if (bonus) startBonus(concept === null);
  topics.forEach((topic, c) => {
    const own = results.filter((_, i) => concepts[c].includes(asked[i]));
    const marks = topic.querySelector<HTMLElement>('[data-topic-marks]')!;
    marks.textContent = fill(marks.dataset.text!, countRight(own), own.length);
    // Every concept can be practised again. The missed ones stand out.
    topic.querySelector('.exam-more')?.classList.toggle('btn-ghost', countRight(own) === own.length);
  });
}

/** The bonus question is only for fun: nothing is marked, remembered or sent. */
function startBonus(shown: boolean) {
  bonus!.hidden = !shown;
  delete bonus!.dataset.result;
  checkBonus!.hidden = false;
  checkBonus!.disabled = true;
  for (const choice of choicesOf(bonus!)) choice.checked = choice.disabled = false;
}

function open() {
  progress ??= newTry(null);
  saveProgress(id, pool.length, progress);
  const { asked, answers, concept } = progress;
  arrange(asked);
  const title = byId('step-title');
  title.textContent = concept === null ? title.dataset.whole! : title.dataset.practising!.replace('{concept}', conceptName(concept));
  setCovering(true);
  const firstUnanswered = answers.indexOf(null);
  showStep(current || (firstUnanswered < 0 ? asked.length : firstUnanswered));
}

/** Its own history entry, so a phone's Back button leaves the questions but stays on this page. */
function openFromButton() {
  history.pushState({ exam: true }, '');
  open();
}

function leaveQuestions() {
  setCovering(false);
  render();
  if (progress?.finished) {
    scrollTo(0, 0);
    byId('marks-title').focus();
  } else byId('start').focus();
}

function close() {
  leaveQuestions();
  if (history.state?.exam) history.back();
}

function finish() {
  progress!.finished = true;
  saveProgress(id, pool.length, progress!);
  const { asked, answers, concept } = progress!;
  // Practice on one concept is neither a mark for the whole exam nor counted as taking it.
  if (concept === null) {
    const right = countRight(markAnswers(answers, asked.map((q) => key[q])));
    // Someone who only looked, and answered nothing, hasn't taken the exam.
    if (answers.some((a) => a !== null)) {
      const last = loadMarks()[id];
      sendTry({
        exam: id,
        edition: exam.dataset.edition!,
        lessons: exam.dataset.lessons!.split(' ').map((lesson) => lessonSince(lesson, last)),
        before: beforeOf(last, asked.length),
        answers: asked.map((place, i) => [place, answers[i]]),
      });
    }
    saveMarks(id, { right, total: asked.length });
  }
  close();
}

function startNew(concept: number | null) {
  progress = newTry(concept);
  current = 0;
  render();
  openFromButton();
}

pool.forEach((question, place) =>
  question.addEventListener('change', (event) => {
    if (!progress) return;
    progress.answers[progress.asked.indexOf(place)] = Number((event.target as HTMLInputElement).value);
    saveProgress(id, pool.length, progress);
  }),
);
byId('start').addEventListener('click', openFromButton);
byId('restart').addEventListener('click', () => startNew(null));
byId('whole').addEventListener('click', () => startNew(null));
byId('again').addEventListener('click', () => startNew(progress?.concept ?? null));
for (const button of all('[data-practise]')) button.addEventListener('click', () => startNew(Number(button.dataset.practise)));
bonus?.addEventListener('change', () => (checkBonus!.disabled = false));
checkBonus?.addEventListener('click', () => {
  const choices = choicesOf(bonus!);
  bonus!.dataset.result = choices[Number(bonus!.dataset.answer)].checked ? 'right' : 'wrong';
  for (const choice of choices) choice.disabled = true;
  checkBonus.hidden = true;
  byId('bonus-why').focus();
});
byId('step-close').addEventListener('click', close);
byId('step-back').addEventListener('click', () => showStep(current - 1));
next.addEventListener('click', () => (current === progress!.asked.length ? finish() : showStep(current + 1)));
for (const button of all('[data-go]')) button.addEventListener('click', () => showStep(Number(button.dataset.go)));
addEventListener('popstate', () => {
  if (history.state?.exam && !progress?.finished) open();
  else if (exam.dataset.mode === 'steps') leaveQuestions();
});
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && exam.dataset.mode === 'steps') close();
});

// The marks sit at the top of the page, so never return to an old scroll position.
history.scrollRestoration = 'manual';
render();
if (history.state?.exam && !progress?.finished) open();

const answers = exam.querySelector<HTMLDetailsElement>('.answers')!;
addEventListener('beforeprint', () => (answers.open = true));
addEventListener('afterprint', () => (answers.open = false));
document.getElementById('print')?.addEventListener('click', () => print());
