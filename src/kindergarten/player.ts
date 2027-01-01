/**
 * Opens a picture book one screen at a time, over the whole window. English lines are recordings in public/voice/,
 * and Filipino ones use the device's own voice, or the grown-up's: an English voice must never read Filipino.
 */
import { rememberLesson } from '../exams/device-memory';
import { hideRestOfPage } from '../lessons/cover-page';
import { chooseVoice } from '../lessons/speech';
import { countLesson } from '../usage/count';

type Language = 'en' | 'fil';
const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const book = byId('book');
const player = byId('book-player');
const stage = byId('book-stage');
const languages = byId('book-languages');
const start = byId('book-start');
const next = byId<HTMLButtonElement>('book-next');
const hear = byId<HTMLButtonElement>('book-hear');
const screens = [...stage.querySelectorAll<HTMLElement>('.pb-screen')];
const lesson = book.dataset.lesson!;
const memory = 'book-language';
let at = 0;
let counted: 'nothing' | 'started' | 'finished' = 'nothing';

const language = () => book.dataset.language as Language;
const isOpen = () => book.hasAttribute('data-open');
const filipino = () => (window.speechSynthesis ? chooseVoice(speechSynthesis.getVoices(), 'fil') : undefined);
/** The lines inside `part` in the language that the book is open in. */
const linesIn = (part: Element) => [...part.querySelectorAll<HTMLElement>(`[data-in="${language()}"] p`)];

/** Safari plays sound only from a server that sends pieces of a file, or from a copy that the page already has. So each recording is fetched whole. */
const recordings = new Map<string, Promise<string>>();
function recording(name: string) {
  let found = recordings.get(name);
  if (!found) {
    found = fetch(`/voice/${name}.mp3`).then(async (response) => {
      if (!response.ok) throw new Error(`${response.status}`);
      return URL.createObjectURL(await response.blob());
    });
    found.catch(() => recordings.delete(name));
    recordings.set(name, found);
  }
  return found;
}
/** One player for every line, because phones let a page go on playing only in the one that a tap started. */
const audio = new Audio();
/** Goes up when something new is said, so that what was planned before it stays silent. */
let turn = 0;

function hush() {
  turn++;
  audio.pause();
  window.speechSynthesis?.cancel();
  delete hear.dataset.busy;
  for (const line of stage.querySelectorAll('[data-saying]')) line.removeAttribute('data-saying');
}
const wait = (time: number) => new Promise((done) => setTimeout(done, time));

async function sayLine(line: HTMLElement) {
  if (language() === 'en') {
    const mine = turn;
    const source = await recording(line.dataset.voice!);
    if (mine !== turn) return;
    audio.src = source;
    await new Promise<void>((done, fail) => {
      audio.onended = () => done();
      audio.onerror = () => fail(new Error('No sound'));
      audio.play().catch(fail);
    });
    return;
  }
  const voice = filipino();
  if (!voice) return;
  await new Promise<void>((done, fail) => {
    const said = new SpeechSynthesisUtterance(line.textContent!);
    Object.assign(said, { voice, lang: voice.lang, rate: 0.8, onend: () => done(), onerror: () => fail(new Error('No voice')) });
    speechSynthesis.speak(said);
  });
}
/** Says lines one after another. Gives back false if something else was said meanwhile, or the device can't. */
async function say(lines: HTMLElement[], each: (index: number) => void = () => {}): Promise<boolean> {
  hush();
  if (language() === 'fil' && !filipino()) return false;
  const mine = turn;
  hear.dataset.busy = '';
  try {
    for (const [i, line] of lines.entries()) {
      line.dataset.saying = '';
      each(i);
      await sayLine(line);
      if (mine !== turn) return false;
      line.removeAttribute('data-saying');
      await wait(450);
      if (mine !== turn) return false;
    }
    return true;
  } catch {
    return false;
  } finally {
    if (mine === turn) {
      hush();
      each(-1);
    }
  }
}

/** What a screen shows: its own words, the answer, or what a picture shows. */
function show(screen: HTMLElement, what?: 'then' | number) {
  if (what === undefined) delete screen.dataset.shows;
  else screen.dataset.shows = String(what);
  for (const reply of screen.querySelectorAll<HTMLElement>('[data-reply]')) reply.toggleAttribute('data-now', reply.dataset.reply === String(what));
  const button = screen.querySelector<HTMLElement>('[data-show]');
  if (button) button.hidden = what === 'then';
}
function read() {
  const screen = screens[at];
  const answered = screen.dataset.shows === 'then';
  if (!answered) show(screen);
  const pictures = [...screen.querySelectorAll<HTMLElement>('.pb-picture')];
  const lines = linesIn(screen.querySelector(answered ? '[data-then]' : '[data-said]')!);
  // In a game, the last lines are about the pictures, one each.
  const before = lines.length - pictures.length;
  say(lines, screen.dataset.kind !== 'play' ? undefined : (i) => pictures.forEach((picture, n) => {
    if (n === i - before) picture.dataset.mark = 'saying';
    else delete picture.dataset.mark;
  }));
}

function count(last: boolean) {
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

function open(index: number) {
  if (index === 0 && at === screens.length - 1) counted = 'nothing';
  at = index;
  const screen = screens[at];
  const last = at === screens.length - 1;
  for (const each of screens) each.toggleAttribute('data-now', each === screen);
  show(screen);
  for (const picture of screen.querySelectorAll<HTMLElement>('.pb-picture')) delete picture.dataset.mark;
  book.dataset.at = at === 0 ? 'first' : last ? 'last' : 'middle';
  byId<HTMLProgressElement>('book-bar').value = at + 1;
  byId('book-back').style.visibility = at ? '' : 'hidden';
  next.toggleAttribute('data-waits', screen.dataset.kind === 'tap');
  stage.scrollTop = 0;
  screen.focus({ preventScroll: true });
  read();
  // The next screen's recordings are ready before the child is.
  if (language() === 'en') for (const line of screens[at + 1]?.querySelectorAll<HTMLElement>('[data-voice]') ?? []) recording(line.dataset.voice!).catch(() => {});
  if (at) count(last);
}

/** Every picture answers. Another one says what it shows, and then the question comes again. */
async function pick(picture: HTMLElement) {
  const screen = screens[at];
  const n = Number(picture.dataset.picture);
  const right = n === Number(screen.dataset.right);
  for (const other of screen.querySelectorAll<HTMLElement>('[data-mark="saying"]')) delete other.dataset.mark;
  picture.dataset.mark = right ? 'right' : 'tried';
  if (right) next.removeAttribute('data-waits');
  show(screen, n);
  const spoken = await say(linesIn(screen.querySelector(`[data-reply="${n}"]`)!));
  if (right) return;
  const mine = turn;
  // Without a voice, the grown-up needs time to read it aloud.
  if (!spoken) {
    if (language() === 'en' || filipino()) return;
    await wait(3500);
  }
  if (mine === turn && screen === screens[at] && isOpen()) read();
}

function setLanguage(to: Language) {
  hush();
  book.dataset.language = to;
  for (const button of languages.querySelectorAll<HTMLElement>('button')) button.setAttribute('aria-pressed', String(button.dataset.setLanguage === to));
  checkVoice();
}
/** Without a Filipino voice there is nothing to press, and the first screen says so. */
function checkVoice() {
  const silent = language() === 'fil' && !filipino();
  hear.hidden = silent;
  byId('book-read').hidden = !silent;
}

function setOpen(opening: boolean) {
  if (opening === isOpen()) return;
  book.toggleAttribute('data-open', opening);
  hideRestOfPage(player, opening);
  for (const picture of stage.querySelectorAll<HTMLButtonElement>('button.pb-picture')) picture.disabled = !opening;
  for (const button of stage.querySelectorAll<HTMLElement>('[data-show]')) button.hidden = !opening;
  if (opening) {
    player.setAttribute('role', 'dialog');
    player.setAttribute('aria-modal', 'true');
    byId('book-languages-here').append(languages);
    // Opening it again goes on from the same screen, in case a child closed it by accident.
    open(at === screens.length - 1 ? 0 : at);
  } else {
    hush();
    player.setAttribute('role', 'group');
    player.removeAttribute('aria-modal');
    start.after(languages);
    start.focus({ preventScroll: true });
  }
}
function close() {
  setOpen(false);
  if (history.state?.book) history.back();
}

try {
  const remembered = localStorage.getItem(memory);
  if (remembered === 'en' || remembered === 'fil') setLanguage(remembered);
} catch {
  // Storage may be blocked. The book opens in the page's language.
}
start.hidden = languages.hidden = false;
checkVoice();
window.speechSynthesis?.addEventListener?.('voiceschanged', checkVoice);
// The title is said on the tap that opens the book, which is what lets phones play the rest.
if (language() === 'en') recording(screens[0].querySelector<HTMLElement>('[data-voice]')!.dataset.voice!).catch(() => {});

start.addEventListener('click', () => {
  // Its own history entry, so a phone's Back button closes the book and stays on the page.
  history.pushState({ book: true }, '');
  setOpen(true);
});
addEventListener('popstate', () => setOpen(!!history.state?.book));
addEventListener('pageshow', () => rememberLesson(lesson, 'opened'));
byId('book-close').addEventListener('click', close);
byId('book-back').addEventListener('click', () => open(at - 1));
next.addEventListener('click', () => open((at + 1) % screens.length));
hear.addEventListener('click', () => ('busy' in hear.dataset ? hush() : read()));
languages.addEventListener('click', (event) => {
  const to = (event.target as HTMLElement).closest<HTMLElement>('[data-set-language]')?.dataset.setLanguage as Language | undefined;
  if (!to || to === language()) return;
  setLanguage(to);
  try {
    localStorage.setItem(memory, to);
  } catch {
    // Not remembered, but the choice still works on this page.
  }
  if (isOpen()) open(at);
});
stage.addEventListener('click', (event) => {
  if (!isOpen()) return;
  const target = event.target as HTMLElement;
  const picture = target.closest<HTMLElement>('[data-picture]');
  if (picture) pick(picture);
  if (target.closest('[data-show]')) {
    show(screens[at], 'then');
    read();
  }
});
addEventListener('keydown', (event) => {
  if (!isOpen()) return;
  if (event.key === 'Escape') return close();
  // Holding a key down must not race through the book, and Alt with an arrow is the browser's own Back.
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft' && at > 0) open(at - 1);
  if (event.key === 'ArrowRight' && at < screens.length - 1) open(at + 1);
});
document.getElementById('print')?.addEventListener('click', () => print());
