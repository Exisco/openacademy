/**
 * Reads a lesson step or exam question aloud with the voice built into the phone or computer, so it adds
 * nothing to download. Filipino is never read by an English voice: when no Filipino
 * voice is listed, the page says so and shows no button.
 */
import { chooseVoice, speechChunks } from './speech';

const article = document.querySelector<HTMLElement>('.lesson')!;
const note = document.getElementById('listen-note')!;
const buttons = [...article.querySelectorAll<HTMLButtonElement>('[data-listen]')];
/** In a story book, each page has a button too, so a child can hear one page again. */
const pageButtons = [...article.querySelectorAll<HTMLElement>('.book-page')].map((page) => {
  const button = buttons[0].cloneNode(true) as HTMLButtonElement;
  button.addEventListener('click', () => {
    const reading = button.hasAttribute('data-reading-now');
    stopListening();
    if (!reading) read(button, linesIn(page, 'p'));
  });
  page.append(button);
  return button;
});
const language = article.dataset.language as 'en' | 'fil';
const rate = { early: 0.8, middle: 0.9, upper: 1 }[article.dataset.reading as 'early' | 'middle' | 'upper'];
// Missing in some in-app browsers.
const speech = window.speechSynthesis as SpeechSynthesis | undefined;
let voice: SpeechSynthesisVoice | undefined;
/** Sent when a step opens or closes, or reading starts: anything else that makes sound must stop. */
export const quiet = 'lesson-quiet';
const askForQuiet = () => document.dispatchEvent(new Event(quiet));
/** Rises each time reading starts or stops, so late events from an old reading are ignored. */
let turn = 0;
/** Step by step: once a child taps Listen, each step they open is read until they turn it off or close. */
let staysOn = false;

type Line = { block: HTMLElement; text: string };

function linesIn(part: HTMLElement, what = 'h2, .lesson-text :is(p, li, tr, h3, h4), .exam-choices p'): Line[] {
  const blocks = [...part.querySelectorAll<HTMLElement>(what)].filter(
    // An item's own paragraphs are read with the item. Folded answers are not read out.
    (block) => !block.parentElement!.closest('li') && (block.checkVisibility?.() ?? block.offsetParent !== null),
  );
  return blocks.flatMap((block) => {
    const copy = block.cloneNode(true) as HTMLElement;
    // A child counts what is in a picture, so its description would give answers away.
    copy.querySelectorAll('.picture').forEach((picture) => picture.remove());
    copy.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
    copy.querySelectorAll('td, th').forEach((cell) => cell.append(', '));
    const list = block.matches('ol > li') ? [...block.parentElement!.children] : [];
    const number = list.length ? `${(block.parentElement as HTMLOListElement).start + list.indexOf(block)}. ` : '';
    const text = copy.textContent!.trim();
    return text ? speechChunks(number + text, language).map((chunk) => ({ block, text: chunk })) : [];
  });
}

function keepOn(on: boolean) {
  staysOn = on;
  for (const button of buttons) {
    if (article.dataset.mode === 'steps') button.setAttribute('aria-pressed', String(on));
    else button.removeAttribute('aria-pressed');
  }
}

/** Call this from the tap itself: iPhones refuse speech that no tap started. */
export function openedStep(step: HTMLElement) {
  askForQuiet();
  stopListening();
  keepOn(staysOn);
  if (staysOn && voice) readStep(step);
}

export function closedSteps() {
  askForQuiet();
  stopListening();
  keepOn(false);
}

function readStep(step: HTMLElement) {
  read(step.querySelector<HTMLButtonElement>('[data-listen]')!, linesIn(step));
}

export function stopListening() {
  turn++;
  speech?.cancel();
  article.querySelector('.being-read')?.classList.remove('being-read');
  for (const button of [...buttons, ...pageButtons]) button.removeAttribute('data-reading-now');
}

function read(button: HTMLButtonElement, lines: Line[]) {
  stopListening();
  askForQuiet();
  const mine = turn;
  button.setAttribute('data-reading-now', '');
  const say = (i: number) => {
    if (mine !== turn) return;
    if (i === lines.length) return stopListening();
    const { block, text } = lines[i];
    if (!block.classList.contains('being-read')) {
      article.querySelector('.being-read')?.classList.remove('being-read');
      block.classList.add('being-read');
      block.scrollIntoView({ block: 'nearest' });
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice!;
    utterance.lang = voice!.lang.replace('_', '-');
    utterance.rate = rate;
    utterance.onend = () => say(i + 1);
    utterance.onerror = () => {
      if (mine !== turn) return;
      stopListening();
      keepOn(false);
      note.hidden = false;
      note.textContent = note.dataset.failed!;
    };
    speech!.speak(utterance);
  };
  say(0);
}

for (const button of buttons)
  button.addEventListener('click', () => {
    if (article.dataset.mode === 'steps') {
      stopListening();
      keepOn(!staysOn);
      if (staysOn) readStep(button.closest<HTMLElement>('[data-step]')!);
      return;
    }
    if (button.hasAttribute('data-reading-now')) return stopListening();
    readStep(button.closest<HTMLElement>('[data-step]')!);
  });

article.querySelector<HTMLDetailsElement>('[data-step] .answers')?.addEventListener('toggle', (event) => {
  const answers = event.currentTarget as HTMLDetailsElement;
  if (staysOn && answers.open) readStep(answers.closest<HTMLElement>('[data-step]')!);
});

function findVoice() {
  voice = speech && chooseVoice(speech.getVoices(), language);
  for (const button of [...buttons, ...pageButtons]) button.hidden = !voice;
  if (voice) {
    // Android lists Filipino even when its voice isn't installed, then reads in English. Pages can't detect that.
    const mayBeMissing = language === 'fil' && /Android/.test(navigator.userAgent);
    note.hidden = !mayBeMissing;
    if (mayBeMissing) note.textContent = note.dataset.install!;
  }
}
findVoice();
speech?.addEventListener?.('voiceschanged', findVoice);
// Voices can arrive late, and Safari doesn't always announce them.
setTimeout(() => {
  if (!voice) findVoice();
  if (voice) return;
  note.hidden = false;
  note.textContent = note.dataset.none!;
}, 1500);
addEventListener('pagehide', stopListening);
