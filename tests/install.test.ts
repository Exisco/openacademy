import { expect, it } from 'vitest';
import { needsSteps } from '../src/components/install';

const iPhone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';

it.each([
  ['Safari on an iPhone', `${iPhone} Version/26.0 Mobile/15E148 Safari/604.1`, 5, true],
  ['Chrome on an iPhone', `${iPhone} CriOS/143.0.0.0 Mobile/15E148 Safari/604.1`, 5, true],
  ['Safari on an iPad, which says it is a Mac', mac, 5, true],
  ['Safari on a Mac', mac, 0, false],
  ['the browser inside Facebook on an iPhone', `${iPhone} Mobile/15E148 [FBAN/FBIOS;FBAV/540.0.0;]`, 5, false],
  ['the same, naming Safari', `${iPhone} Version/26.0 Mobile/15E148 Safari/604.1 [FBAN/FBIOS;FBAV/540.0.0;]`, 5, false],
  ['Chrome on Android, which offers to install by itself', 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36', 5, false],
])('shows the steps for the home screen where they work: %s', (_, agent, touchPoints, shown) => {
  expect(needsSteps(agent, touchPoints)).toBe(shown);
});
