/**
 * The three things a child can do in a step: pick, carry and rub. Each one also works with single taps and with the keyboard.
 * They find their parts by data attributes, which src/components/GameStep.astro writes.
 */
import { Coverage, judgePick } from './rules.ts';

/** What an action tells the player. */
export interface Report {
  /** Something went right, but the step may go on. */
  right(): void;
  /** Another thing was picked. Its own words help the child to look again. */
  other(id: string): void;
  /** Where the tool is, as shares of the scene. */
  rubbing(x: number, y: number): void;
  done(): void;
}
/** Starts a step's action once, and gives back what puts it as it was. */
export type Action = (step: HTMLElement, report: Report) => () => void;

const things = (step: HTMLElement, kind: string) => [...step.querySelectorAll<HTMLButtonElement>(`[data-${kind}]`)];

/** The click that ends a drag follows at once, if it comes. A later one is a new press, which clears this timer. */
const afterClick = (forget: () => void) => window.setTimeout(forget, 100);

const pick: Action = (step, report) => {
  const order = step.dataset.order!.split(' ');
  const buttons = things(step, 'choice');
  let found = 0;
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const judged = judgePick(order, found, button.dataset.choice!);
      if (judged === 'already' || found === order.length) return;
      if (judged === 'other') return report.other(button.dataset.choice!);
      found++;
      button.dataset.found = order.length > 1 ? String(found) : '✓';
      button.setAttribute('aria-pressed', 'true');
      report.right();
      if (found === order.length) report.done();
    });
  }
  return () => {
    found = 0;
    for (const button of buttons) {
      delete button.dataset.found;
      button.setAttribute('aria-pressed', 'false');
    }
  };
};

/** Drag a thing to its place, or press the thing and then the place. */
const carry: Action = (step, report) => {
  const loads = things(step, 'load');
  const [place] = things(step, 'place');
  const hold = (held?: HTMLElement) => {
    for (const load of loads) load.setAttribute('aria-pressed', String(load === held));
    place.toggleAttribute('data-waits', !!held);
  };
  const isHeld = (load: HTMLElement) => load.getAttribute('aria-pressed') === 'true';
  const put = (load: HTMLElement) => {
    // The place can be pressed while a finger still drags the thing.
    if (load.hidden) return;
    hold();
    load.hidden = true;
    const next = loads.find((other) => !other.hidden);
    report.right();
    if (next) return next.focus({ preventScroll: true });
    step.dataset.changed = '';
    report.done();
  };
  const letGo: (() => void)[] = [];
  for (const load of loads) {
    /** Only the finger that took the thing moves it. */
    let from: { x: number; y: number; finger: number } | undefined;
    let dragged = false;
    let forgetting = 0;
    const free = () => {
      from = undefined;
      load.style.translate = '';
      delete load.dataset.moving;
    };
    letGo.push(() => {
      free();
      dragged = false;
    });
    const drop = (event: PointerEvent, cancelled: boolean) => {
      if (from?.finger !== event.pointerId) return;
      free();
      if (!dragged) return;
      forgetting = afterClick(() => (dragged = false));
      // A little room around the place, because small fingers let go early.
      const box = place.getBoundingClientRect();
      const room = box.width * 0.15;
      const inside = event.clientX > box.left - room && event.clientX < box.right + room && event.clientY > box.top - room && event.clientY < box.bottom + room;
      hold();
      if (inside && !cancelled) put(load);
    };
    load.addEventListener('pointerdown', (event) => {
      if (event.button || load.disabled || from) return;
      clearTimeout(forgetting);
      from = { x: event.clientX, y: event.clientY, finger: event.pointerId };
      dragged = false;
      load.setPointerCapture(event.pointerId);
    });
    load.addEventListener('pointermove', (event) => {
      if (from?.finger !== event.pointerId) return;
      const x = event.clientX - from.x, y = event.clientY - from.y;
      // A child's finger slides a little in a tap.
      if (!dragged && Math.hypot(x, y) < 12) return;
      if (!dragged) hold(load);
      dragged = true;
      load.dataset.moving = '';
      load.style.translate = `${x}px ${y}px`;
    });
    load.addEventListener('pointerup', (event) => drop(event, false));
    for (const end of ['pointercancel', 'lostpointercapture'] as const) load.addEventListener(end, (event) => drop(event, true));
    load.addEventListener('click', (event) => {
      // The browser also sends a click at the end of a drag. One from the keyboard has no detail.
      if (dragged && event.detail) return void (dragged = false);
      hold(isHeld(load) ? undefined : load);
      if (isHeld(load) && event.detail === 0) place.focus({ preventScroll: true });
    });
  }
  place.addEventListener('click', () => {
    const load = loads.find((each) => isHeld(each) && !each.hidden);
    if (load) put(load);
  });
  return () => {
    hold();
    for (const free of letGo) free();
    for (const load of loads) load.hidden = false;
    delete step.dataset.changed;
  };
};

/** Rub all over a thing. Each tap or key press rubs one more spot. */
const rub: Action = (step, report) => {
  const [thing] = things(step, 'rub');
  const tool = step.querySelector<HTMLElement>('[data-tool]')!;
  /** Where the tool lies until a finger comes. */
  const waits = tool.style.cssText;
  const wiped = thing.querySelector<SVGPathElement>('[data-wiped]')!;
  const [, , wide, high] = thing.querySelector('svg')!.getAttribute('viewBox')!.split(' ').map(Number);
  const unit = wide / 100;
  const brush = Number(wiped.getAttribute('stroke-width')) / 2 / unit;
  const covered = new Coverage((high / wide) * 100, thing.dataset.rub === 'round', brush, 0.9);
  let at: { x: number; y: number } | undefined;
  /** Only the finger that began to rub goes on. */
  let finger: number | undefined;
  let fresh = false;
  let forgetting = 0;
  let done = false;

  const rubTo = (x: number, y: number) => {
    const from = at ?? { x, y };
    fresh = covered.rub(from.x, from.y, x, y) || fresh;
    const point = (p: { x: number; y: number }) => `${(p.x * unit).toFixed(1)} ${(p.y * unit).toFixed(1)}`;
    wiped.setAttribute('d', `${wiped.getAttribute('d') ?? ''}M${point(from)}L${point({ x: x + 0.01, y })}`);
    // The tool lies in the scene, beside the thing. Its place counts from inside the scene's border.
    const scene = tool.parentElement!, edge = scene.getBoundingClientRect(), box = thing.getBoundingClientRect();
    const across = (box.left + (x / 100) * box.width - edge.left - scene.clientLeft) / scene.clientWidth, down = (box.top + (y / 100) * box.width - edge.top - scene.clientTop) / scene.clientHeight;
    tool.style.left = `${across * 100}%`;
    tool.style.top = `${down * 100}%`;
    report.rubbing(across, down);
    if (!covered.enough) return;
    done = true;
    at = undefined;
    step.dataset.changed = '';
    report.right();
    report.done();
  };
  const place = (event: PointerEvent) => {
    const box = thing.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.width) * 100] as const;
  };
  thing.addEventListener('pointerdown', (event) => {
    if (event.button || done || thing.disabled || at) return;
    clearTimeout(forgetting);
    finger = event.pointerId;
    thing.setPointerCapture(event.pointerId);
    const [x, y] = place(event);
    fresh = false;
    at = { x, y };
    rubTo(x, y);
  });
  thing.addEventListener('pointermove', (event) => {
    if (!at || event.pointerId !== finger) return;
    const [x, y] = place(event);
    rubTo(x, y);
    if (!done) at = { x, y };
  });
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    thing.addEventListener(end, (event) => {
      if (!at || event.pointerId !== finger) return;
      at = undefined;
      forgetting = afterClick(() => (fresh = false));
    });
  }
  thing.addEventListener('click', (event) => {
    // A key press, a screen reader, or a tap on a spot that is clean already.
    const next = !done && !(fresh && event.detail) && covered.next();
    fresh = false;
    if (next) rubTo(next.x + brush * 0.7, next.y + brush * 0.7);
  });
  return () => {
    covered.clear();
    done = false;
    at = undefined;
    wiped.removeAttribute('d');
    tool.style.cssText = waits;
    delete step.dataset.changed;
  };
};

export const actions: Record<string, Action> = { pick, carry, rub };
