/** Small drawings that fly up from a point and fade: bubbles, drops and stars. They are only for show, and take no taps. */
const still = matchMedia('(prefers-reduced-motion: reduce)');
/** More than this at once would slow a cheap phone. */
const most = 24;

/** `drawing` is the id of a drawing on the page. x and y are shares of the scene. */
export function throwBits(scene: Element, drawing: string, x: number, y: number, count: number) {
  if (still.matches) return;
  const room = most - scene.querySelectorAll('[data-bit]').length;
  for (let i = 0; i < Math.min(count, room); i++) {
    const bit = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    bit.dataset.bit = '';
    bit.setAttribute('viewBox', '-16 -16 32 32');
    bit.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#${drawing}`);
    bit.append(use);
    const turn = Math.random() * 2 * Math.PI, far = 0.5 + Math.random();
    bit.style.left = `${x * 100}%`;
    bit.style.top = `${y * 100}%`;
    bit.style.setProperty('--bit-x', `${Math.cos(turn) * far * 200}%`);
    bit.style.setProperty('--bit-y', `${Math.sin(turn) * far * 200 - 80}%`);
    bit.style.setProperty('--bit-size', String(0.5 + Math.random() * 0.8));
    bit.addEventListener('animationend', () => bit.remove());
    scene.append(bit);
  }
}
