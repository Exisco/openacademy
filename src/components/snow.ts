/** Snow on the walls of the school at Christmas. The site is built once and stays up, so the visitor's own date decides. */

/** From 1 December until Three Kings, 6 January, every year. */
export const isSnowSeason = (day: Date) => day.getMonth() === 11 || (day.getMonth() === 0 && day.getDate() <= 6);

const memory = 'snow';
/** Storage may be blocked. Then the choice lasts until the page closes. */
const wasStopped = () => {
  try {
    return localStorage.getItem(memory) === 'off';
  } catch {
    return false;
  }
};
const remember = (stopped: boolean) => {
  try {
    if (stopped) localStorage.setItem(memory, 'off');
    else localStorage.removeItem(memory);
  } catch {}
};

const between = (low: number, high: number) => low + Math.random() * (high - low);

/** Flakes for one wall. Each is a column as tall as the wall with its flake at the foot, so it falls by its own height. */
function snowfall(wall: HTMLElement, drawing: SVGElement) {
  const layer = document.createElement('div');
  layer.className = 'snow no-print';
  layer.setAttribute('aria-hidden', 'true');
  const count = Math.round(Math.min(40, (wall.clientWidth * wall.clientHeight) / 27_000));
  for (let i = 0; i < count; i++) {
    const flake = document.createElement('span');
    const size = between(1.25, 2.5);
    // Bigger flakes seem nearer, so they fall faster: 30 to 60 pixels a second.
    const seconds = wall.clientHeight / (size * 20 + between(5, 10));
    // Spread evenly with a little chance, so they never bunch up. The wait is negative, so snow is already falling.
    flake.style.cssText = `left: ${((i + Math.random()) / count) * 100}%; --size: ${size}rem; --fall: ${seconds}s; --wait: ${-Math.random() * seconds}s; --sway: ${between(3, 6)}s`;
    flake.append(drawing.cloneNode(true));
    layer.append(flake);
  }
  return layer;
}

export function startSnow(button: HTMLButtonElement) {
  if (!isSnowSeason(new Date()) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const scene = button.closest<HTMLElement>('.scene')!;
  const wall = scene.querySelector<HTMLElement>('.room, .study') ?? scene;
  const drawing = button.querySelector('svg')!;
  let layer: HTMLElement | undefined;
  const show = (snowing: boolean) => {
    layer?.remove();
    layer = snowing ? snowfall(wall, drawing) : undefined;
    if (layer) wall.append(layer);
    button.querySelector('span')!.textContent = (snowing ? button.dataset.stop : button.dataset.start)!;
  };
  show(!wasStopped());
  button.hidden = false;
  button.addEventListener('click', () => {
    remember(Boolean(layer));
    show(!layer);
  });
}
