/**
 * Plays a game one step at a time over the whole window. A finished step leads to the next by itself, once its words are heard or can be read. It keeps nothing on the device and counts nothing: closing the page forgets it all.
 * This folder imports nothing from the rest of the site, so that it can be used elsewhere. tests/games.test.ts checks that.
 */
import { actions } from './actions.ts';
import { throwBits } from './bits.ts';
import { Sound, type Layer } from './sound.ts';

export interface Around {
  /** Keeps the page behind the game from being tapped, tabbed to or read out. */
  cover(player: HTMLElement, covered: boolean): void;
  /** The game is closed, and the real task follows. */
  doItForReal(): void;
}

export function startGame(game: HTMLElement, { cover, doItForReal }: Around) {
  const part = <T extends HTMLElement = HTMLElement>(name: string) => game.querySelector<T>(`[data-part="${name}"]`)!;
  const player = part('player');
  const stage = part('stage');
  const start = part('start');
  const steps = [...stage.querySelectorAll<HTMLElement>('[data-step]')];
  /** The addresses of the sounds that steps name. */
  const sounds: Record<string, string> = JSON.parse(game.dataset.sounds!);
  const sound = new Sound(sounds.music);
  const last = steps.length - 1;
  let at = 0;
  /** When the next bubbles or drops may fly off. */
  let nextBit = 0;
  /** Leads to the next step, a little after this one is done. */
  let goingOn = 0;
  /** Goes up with everything that is told, so that only the last can lead on. */
  let told = 0;
  const sceneOf = (step: HTMLElement) => step.querySelector('[data-scene]')!;

  const isOpen = () => game.hasAttribute('data-open');

  function goOnIn(wait: number) {
    goingOn = window.setTimeout(() => (document.hidden ? goOnIn(1000) : open(at + 1)), wait);
  }
  function stay() {
    told++;
    clearTimeout(goingOn);
  }

  /** Shows one part of a step's words, and says it, unless they were heard already. After the words of a finished step, the next step comes. */
  async function tell(step: HTMLElement, what: string, wait = 0, aloud = true) {
    stay();
    const mine = told;
    const began = performance.now();
    step.dataset.shows = what;
    const lines: HTMLElement[] = [];
    for (const words of step.querySelectorAll<HTMLElement>('[data-words]')) {
      const now = words.dataset.words === what;
      words.toggleAttribute('data-now', now);
      if (now) lines.push(...words.querySelectorAll<HTMLElement>('[data-voice]'));
    }
    for (const line of stage.querySelectorAll('[data-saying]')) line.removeAttribute('data-saying');
    if (!aloud) return sound.hush();
    const heard = await sound.say(lines.map((line) => line.dataset.voice!), (i) => lines.forEach((line, n) => line.toggleAttribute('data-saying', n === i)), wait);
    if (mine !== told || what !== 'done') return;
    // Without the voice, there is time to read, at a child's two words a second.
    const words = lines.map((line) => line.textContent).join(' ').split(' ').length;
    goOnIn(heard ? 1200 : Math.max(1200, 2000 + words * 500 - (performance.now() - began)));
  }

  const resets = steps.map((step) => actions[step.dataset.step!]?.(step, {
    right: () => {
      sound.play(sounds[step.dataset.sound!]);
      // An answer to another thing no longer fits.
      if (step.dataset.shows !== 'say') tell(step, 'say', 0, false);
    },
    other: (id) => tell(step, id),
    rubbing: (x, y) => {
      sound.rub(sounds[step.dataset.rubbing!]);
      const now = performance.now();
      if (now < nextBit) return;
      nextBit = now + 70;
      throwBits(sceneOf(step), step.dataset.throws!, x, y, 2);
    },
    passing: () => void sound.rub(sounds[step.dataset.rubbing!]),
    done: () => {
      throwBits(sceneOf(step), game.dataset.cheers!, 0.5, 0.6, 14);
      sound.play(sounds.done);
      tell(step, 'done', 700);
    },
  }));

  function open(index: number) {
    at = index;
    const step = steps[at];
    for (const each of steps) each.toggleAttribute('data-now', each === step);
    resets[at]?.(true);
    // Bits that were hidden on their way would fly again.
    for (const bit of stage.querySelectorAll('[data-bit]')) bit.remove();
    game.dataset.at = at === last ? 'last' : 'middle';
    part<HTMLProgressElement>('bar').value = at + 1;
    stage.scrollTop = 0;
    step.focus({ preventScroll: true });
    if (at === last) {
      sound.play(sounds.done);
      throwBits(sceneOf(step), game.dataset.cheers!, 0.5, 0.6, 14);
    }
    tell(step, 'say', at === last ? 700 : 0);
    getReady(step, index);
  }

  const linesOf = (step: HTMLElement | undefined, what: string) => [...(step?.querySelectorAll<HTMLElement>(`[data-words="${what}"] [data-voice]`) ?? [])].map((line) => line.dataset.voice!);
  /** Pictures wait until their step is near. */
  const fetchPictures = (step: HTMLElement | undefined) => {
    for (const picture of step?.querySelectorAll('img') ?? []) picture.loading = 'eager';
    // Those that are rubbed lie in a drawing, which a browser leaves alone while nobody sees it.
    for (const picture of step?.querySelectorAll('image') ?? []) new Image().src = picture.href.baseVal;
  };
  /** Fetches what this step and the start of the next one need, before the child gets there. On a slow connection, the words that are said now come first. */
  async function getReady(step: HTMLElement, index: number) {
    fetchPictures(step);
    if (sound.on.voice) await Promise.all(linesOf(step, 'say').map((line) => sound.load(line)));
    if (at !== index || !isOpen()) return;
    for (const name of [step.dataset.sound, step.dataset.rubbing, 'done']) if (name && sound.on.sounds) sound.load(sounds[name]);
    if (sound.on.voice) for (const line of [...linesOf(step, 'done'), ...linesOf(steps[index + 1], 'say')]) sound.load(line);
    fetchPictures(steps[index + 1]);
    sound.playMusic();
  }

  function setOpen(opening: boolean) {
    if (opening === isOpen()) return;
    game.toggleAttribute('data-open', opening);
    cover(player, opening);
    for (const thing of stage.querySelectorAll<HTMLButtonElement>('button')) thing.disabled = !opening;
    if (opening) {
      player.setAttribute('role', 'dialog');
      player.setAttribute('aria-modal', 'true');
      open(at === last ? 0 : at);
    } else {
      stay();
      sound.sleep();
      // The page can be printed, so every step looks new again. This also lets go of what was being dragged.
      for (const reset of resets) reset?.(false);
      player.setAttribute('role', 'group');
      player.removeAttribute('aria-modal');
      start.focus({ preventScroll: true });
    }
  }
  /** The browser goes back a moment after it is asked to, and the game may be open again by then. */
  let goingBack = false;
  function close() {
    setOpen(false);
    if (goingBack || !history.state?.game) return;
    goingBack = true;
    history.back();
  }
  const addEntry = () => history.pushState({ game: true }, '');

  start.hidden = false;
  // The first pictures are there before Play is tapped.
  addEventListener('load', () => fetchPictures(steps[0]));
  // A page that was loaded again during a game keeps the entry of that game, but the game is closed.
  if (history.state?.game) history.replaceState(null, '');
  start.addEventListener('click', () => {
    sound.wake();
    // Its own history entry, so a phone's Back button closes the game and stays on the page.
    // Closing the game leaves the page where it is, and not where the browser remembers it.
    history.scrollRestoration = 'manual';
    if (!goingBack) addEntry();
    setOpen(true);
  });
  // The browser's Forward button brings the entry back without a tap, so sound may have to wait for one.
  addEventListener('popstate', () => {
    if (goingBack) {
      goingBack = false;
      if (isOpen()) addEntry();
      return;
    }
    if (history.state?.game && !isOpen()) sound.wake(false);
    setOpen(!!history.state?.game);
  });
  part('close').addEventListener('click', close);
  part('again').addEventListener('click', () => open(0));
  part('real').addEventListener('click', () => {
    close();
    doItForReal();
  });
  for (const button of game.querySelectorAll<HTMLElement>('[data-layer]')) {
    button.addEventListener('click', () => {
      const layer = button.dataset.layer as Layer;
      sound.wake();
      sound.turnOn(layer, !sound.on[layer]);
      button.setAttribute('aria-pressed', String(sound.on[layer]));
      if (layer === 'voice' && sound.on.voice) tell(steps[at], steps[at].dataset.shows!);
    });
  }
  // Sound that the browser held back starts with the next touch. A step waits for its words, so they must not stay stuck. Browsers count a finger only once it lifts, and not after a swipe, so its start says nothing yet.
  for (const touch of ['pointerup', 'click', 'keydown']) player.addEventListener(touch, () => isOpen() && sound.wake());
  document.addEventListener('visibilitychange', () => isOpen() && sound.pause(document.hidden));
  addEventListener('keydown', (event) => {
    if (isOpen() && event.key === 'Escape') close();
  });
}
