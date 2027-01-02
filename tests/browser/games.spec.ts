import { readdirSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';

const games = readdirSync('src/content/games').map((name) => name.replace('.yaml', ''));
const part = (page: Page, name: string) => page.locator(`[data-part=${name}]`);
const step = (page: Page) => page.locator('[data-step][data-now]');
const middle = async (thing: Locator) => {
  const { x, y, width, height } = (await thing.boundingBox())!;
  return [x + width / 2, y + height / 2] as const;
};

/** Every problem that a page reports, whatever the test is about. */
let problems: string[];
test.beforeEach(({ page, baseURL }) => {
  problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !/^(data|blob):/.test(request.url())) problems.push(`Asked another site: ${request.url()}`);
    if (request.method() !== 'GET') problems.push(`Sent something: ${request.method()} ${request.url()}`);
  });
});
test.afterEach(() => expect(problems).toEqual([]));

/** Opens a game without its voice, so that a test can move the clock on instead of listening. */
async function open(page: Page, game: string) {
  await page.clock.install();
  await page.goto(`/games/${game}/`);
  await part(page, 'start').click();
  await expect(step(page)).toBeVisible();
  await page.locator('[data-layer=voice]').click();
}

/** Does what a step asks for, in one of three ways. */
type Way = (page: Page, now: Locator, kind: string) => Promise<void>;
const picks = async (now: Locator) => (await now.getAttribute('data-order'))!.split(' ').map((id) => now.locator(`[data-choice=${id}]`));

/** Lets everything go by, until the last view has come. */
const waitForIt = async (page: Page, now: Locator) => {
  for (let i = 0; i < 60 && (await now.getAttribute('data-there')) === null; i++) await page.clock.runFor(500);
  await expect(now).toHaveAttribute('data-there');
};

const drag: Way = async (page, now, kind) => {
  if (kind === 'pick') for (const thing of await picks(now)) await thing.click();
  if (kind === 'carry') {
    for (const load of await now.locator('[data-load]').all()) {
      await page.mouse.move(...(await middle(load)));
      await page.mouse.down();
      await page.mouse.move(...(await middle(now.locator('[data-place]'))), { steps: 5 });
      await page.mouse.up();
      await expect(load).toBeHidden();
    }
  }
  if (kind === 'rub') {
    const { x, y, width, height } = (await now.locator('[data-rub]').boundingBox())!;
    await page.mouse.move(x + width / 2, y + height / 2);
    await page.mouse.down();
    for (let row = 0.05; row < 1; row += 0.1) for (const across of [0.03, 0.97]) await page.mouse.move(x + width * across, y + height * row, { steps: 6 });
    await page.mouse.up();
  }
  if (kind === 'watch') {
    await waitForIt(page, now);
    await now.locator('[data-watch]').click();
  }
};
const tap: Way = async (page, now, kind) => {
  if (kind === 'pick') for (const thing of await picks(now)) await thing.click();
  if (kind === 'carry') {
    for (const load of await now.locator('[data-load]').all()) {
      await load.click();
      await now.locator('[data-place]').click();
    }
  }
  for (let taps = 0; kind === 'rub' && taps < 40 && !(await now.getAttribute('data-changed').then((done) => done !== null)); taps++) await now.locator('[data-rub]').click();
  if (kind === 'watch') await drag(page, now, kind);
};
const keyboard: Way = async (page, now, kind) => {
  const press = async (thing: Locator) => {
    await thing.focus();
    await page.keyboard.press('Enter');
  };
  if (kind === 'pick') for (const thing of await picks(now)) await press(thing);
  if (kind === 'carry') {
    for (const load of await now.locator('[data-load]').all()) {
      await press(load);
      // The keyboard is on the place already.
      await expect(now.locator('[data-place]')).toBeFocused();
      await page.keyboard.press('Enter');
    }
  }
  for (let taps = 0; kind === 'rub' && taps < 40 && !(await now.getAttribute('data-changed').then((done) => done !== null)); taps++) await press(now.locator('[data-rub]'));
  if (kind === 'watch') {
    await waitForIt(page, now);
    await press(now.locator('[data-watch]'));
  }
};

/** Does the step that is open, and lets the next one come. */
async function finish(page: Page, way: Way) {
  const now = step(page);
  const name = (await now.getAttribute('aria-label'))!;
  await way(page, now, (await now.getAttribute('data-step'))!);
  await expect(now.locator('[data-words=done]')).toBeVisible();
  await expect(now).toHaveAccessibleName(name);
  await page.clock.runFor(30_000);
  await expect(step(page)).not.toHaveAccessibleName(name);
}

for (const game of games) {
  test.describe(game, () => {
    for (const [name, way] of Object.entries({ 'a finger that drags and rubs': drag, 'single taps': tap, 'the keyboard': keyboard })) {
      test(`can be played to the end with ${name}`, async ({ page }) => {
        // It plays the whole game, and GitHub's machines draw it without a graphics card.
        test.slow();
        await open(page, game);
        const count = await page.locator('[data-step]').count();
        for (let i = 1; i < count; i++) {
          const now = step(page);
          await expect(now).toHaveAccessibleName(`Step ${i} of ${count}`);
          await expect(now.locator('[data-words=done]')).toBeHidden();
          await finish(page, way);
        }
        await expect(step(page)).toHaveAttribute('data-step', 'finish');
        // Playing again starts from a clean first step.
        await part(page, 'again').click();
        await expect(step(page)).toHaveAccessibleName(`Step 1 of ${count}`);
        await expect(step(page)).not.toHaveAttribute('data-changed');
        await expect(step(page).locator('[data-found], [data-load][hidden]')).toHaveCount(0);
      });
    }

    test('fits the screen without scrolling sideways, and closes in every way', async ({ page }) => {
      await open(page, game);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await part(page, 'close').click();
      await expect(page.locator('.game')).not.toHaveAttribute('data-open');
      await expect(part(page, 'start')).toBeFocused();
      await part(page, 'start').click();
      await page.keyboard.press('Escape');
      await expect(page.locator('.game')).not.toHaveAttribute('data-open');
      await part(page, 'start').click();
      await expect(step(page)).toBeVisible();
      await page.goBack();
      await expect(page.locator('.game')).not.toHaveAttribute('data-open');
      await expect(page).toHaveURL(new RegExp(`/games/${game}/$`));
    });

    test.describe('on every screen', () => {
      // As sharp as an iPad. The phones' own setting would draw an iPad's screen at more than twice the points.
      test.use({ deviceScaleFactor: 2 });
      // The parts of the screen that Safari leaves to a page, and phones.
      for (const [width, height] of [[1180, 734], [820, 1094], [1024, 682], [744, 1047], [390, 664], [360, 560], [740, 340], [853, 533], [700, 560]]) {
        test(`is one screen at ${width} by ${height}, with the rest in sheets over it`, async ({ page }) => {
          // It plays the whole game, and GitHub's machines draw it without a graphics card.
          test.slow();
          await page.setViewportSize({ width, height });
          await page.clock.install();
          await page.goto(`/games/${game}/`);
          const beyond = () => page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]);
          expect(await beyond()).toEqual([0, 0]);
          await expect(part(page, 'start')).toBeInViewport({ ratio: 1 });
          for (const button of await page.locator('[data-opens]').all()) {
            await expect(button).toBeInViewport({ ratio: 1 });
            await button.click();
            const sheet = page.locator('dialog[open]');
            await expect(sheet).toHaveCount(1);
            expect(await sheet.evaluate((each) => each.scrollWidth <= each.clientWidth)).toBe(true);
            await page.mouse.click(2, height - 2);
            await expect(sheet).toHaveCount(0);
          }
          // While playing, no step scrolls either.
          await part(page, 'start').click();
          await page.locator('[data-layer=voice]').click();
          for (let i = await page.locator('[data-step]').count(); i > 0; i--) {
            expect(await part(page, 'stage').evaluate((stage) => stage.scrollHeight - stage.clientHeight)).toBe(0);
            if (i > 1) await finish(page, tap);
          }
        });
      }
    });

    test('says each step aloud, with a switch for each kind of sound', async ({ page }) => {
      await page.goto(`/games/${game}/`);
      const asked: string[] = [];
      page.on('request', (request) => request.url().endsWith('.mp3') && asked.push(request.url()));
      await page.waitForLoadState('networkidle');
      expect(asked, 'Sound waits for a tap').toEqual([]);
      await part(page, 'start').click();
      await expect(step(page).locator('[data-saying]')).toBeVisible();
      await page.locator('[data-layer=voice]').click();
      await expect(page.locator('[data-saying]')).toHaveCount(0);
      for (const layer of ['voice', 'sounds', 'music']) {
        const button = page.locator(`[data-layer=${layer}]`);
        const before = await button.getAttribute('aria-pressed');
        await button.click();
        await expect(button).toHaveAttribute('aria-pressed', String(before !== 'true'));
      }
      await expect(step(page).locator('[data-saying]')).toBeVisible();
    });

    test('keeps nothing about the child', async ({ page, context }) => {
      await open(page, game);
      await drag(page, step(page), (await step(page).getAttribute('data-step'))!);
      expect(await page.evaluate(async () => [localStorage.length, sessionStorage.length, (await indexedDB.databases?.())?.length ?? 0])).toEqual([0, 0, 0]);
      expect(await context.cookies()).toEqual([]);
      await page.reload();
      await part(page, 'start').click();
      await expect(step(page)).toHaveAccessibleName(/^Step 1 /);
    });

    test('stays still for people who ask for less motion', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, game);
      await drag(page, step(page), (await step(page).getAttribute('data-step'))!);
      await expect(page.locator('[data-bit]')).toHaveCount(0);
      const moving = () => page.evaluate(() => document.getAnimations().map((each) => (each as CSSAnimation).animationName ?? (each as CSSTransition).transitionProperty));
      expect(await moving()).toEqual([]);
      await finish(page, tap);
      expect(await moving()).toEqual([]);
    });

    test('closes at once after the page was loaded again', async ({ page }) => {
      await open(page, game);
      await page.reload();
      await part(page, 'start').click();
      await part(page, 'close').click();
      await expect(page.locator('.game')).not.toHaveAttribute('data-open');
      // Going back in the history comes a moment later, and must not open it again.
      await page.waitForTimeout(300);
      await expect(page.locator('.game')).not.toHaveAttribute('data-open');
    });
  });
}

test('the last button leads to the real task', async ({ page }) => {
  // It plays the whole game, and GitHub's machines draw it without a graphics card.
  test.slow();
  await open(page, 'washing-the-dishes');
  for (let i = await page.locator('[data-step]').count(); i > 1; i--) await finish(page, tap);
  await expect(step(page).getByText('Your mission today')).toBeVisible();
  await part(page, 'real').click();
  await expect(page.locator('.game')).not.toHaveAttribute('data-open');
  const sheet = page.getByRole('dialog', { name: 'do it for real, together' });
  await expect(sheet).toBeInViewport();
  // Going back in the history, as the game does when it closes, leaves it open.
  await page.waitForTimeout(300);
  await expect(sheet).toBeInViewport();
  await sheet.getByRole('button', { name: 'Close' }).click();
  await expect(sheet).toBeHidden();
  await expect(part(page, 'start')).toBeFocused();
});

test('the next step comes by itself once the voice has finished', async ({ page }) => {
  await page.goto('/games/washing-the-dishes/');
  await part(page, 'start').click();
  await expect(part(page, 'real')).toBeHidden();
  await page.getByRole('button', { name: 'Knife' }).click();
  const why = step(page).getByText('A knife is sharp.');
  await expect(why).toHaveAttribute('data-saying', { timeout: 10_000 });
  await expect(step(page)).toHaveAccessibleName(/^Step 2 /, { timeout: 15_000 });
  // Closing the game in time keeps the next step from coming.
  await drag(page, step(page), 'carry');
  await part(page, 'close').click();
  await part(page, 'start').click();
  await expect(step(page)).toHaveAccessibleName(/^Step 2 /);
  await expect(step(page).locator('[data-words=done]')).toBeHidden();
});

test('a different answer gets its own words, and the step goes on', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  await page.getByRole('button', { name: 'Cup', exact: true }).click();
  await expect(step(page).getByText('A cup is safe for you to wash.')).toBeVisible();
  await expect(step(page).locator('[data-words=done]')).toBeHidden();
  await page.getByRole('button', { name: 'Knife' }).click();
  await expect(step(page).getByText('Yes, the knife!')).toBeVisible();
});

test('an answer goes away once it no longer fits, and what is found says so', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  for (let i = 0; i < 3; i++) await finish(page, tap);
  const now = step(page);
  await now.getByRole('button', { name: 'Plate' }).click();
  await expect(now.getByText('Look for one that is even cleaner.')).toBeVisible();
  const glass = now.getByRole('button', { name: 'Glass' });
  await expect(glass).toHaveAttribute('aria-pressed', 'false');
  await glass.click();
  await expect(glass).toHaveAttribute('aria-pressed', 'true');
  await expect(now.getByText('Look for one that is even cleaner.')).toBeHidden();
  await expect(now.getByText('Which one do we wash first?')).toBeVisible();
});

test('a key press after a drag that missed picks the thing up', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  await finish(page, tap);
  const rice = page.getByRole('button', { name: 'Rice' });
  await page.waitForTimeout(500);
  // A finger that moved sends no click.
  await rice.evaluate((each) => {
    const { x, y } = each.getBoundingClientRect();
    each.setPointerCapture = () => {};
    for (const [type, by] of [['pointerdown', 0], ['pointermove', 30], ['pointerup', 30]] as const) each.dispatchEvent(new PointerEvent(type, { pointerId: 5, clientX: x + by, clientY: y - by, bubbles: true }));
  });
  await rice.press('Enter');
  await expect(rice).toHaveAttribute('aria-pressed', 'true');
});

test('a second finger rubs nothing', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  while ((await step(page).getAttribute('data-step')) !== 'rub') await finish(page, tap);
  const lines = await step(page).locator('[data-rub]').evaluate((thing) => {
    const { x, y, width, height } = thing.getBoundingClientRect();
    thing.setPointerCapture = () => {};
    const send = (type: string, pointerId: number, across: number) => thing.dispatchEvent(new PointerEvent(type, { pointerId, clientX: x + width * across, clientY: y + height / 2, bubbles: true }));
    const wiped = () => thing.querySelector('[data-wiped]')!.getAttribute('d')!.split('M').length - 1;
    send('pointerdown', 1, 0.2);
    const first = wiped();
    send('pointerdown', 2, 0.8);
    send('pointermove', 2, 0.7);
    send('pointerup', 2, 0.7);
    const second = wiped();
    send('pointermove', 1, 0.3);
    return [first, second, wiped()];
  });
  expect(lines).toEqual([1, 1, 2]);
});

test('the fare goes from hand to hand, and is back at the start when the game is played again', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'riding-a-jeepney');
  while (!(await step(page).locator('[data-mover]').count())) await finish(page, tap);
  const now = step(page);
  const at = async () => (await middle(now.locator('[data-mover]')))[0];
  const start = await at();
  // Nobody can reach past the next rider.
  await now.getByRole('button', { name: 'The driver' }).click();
  await expect(now.getByText('The driver is too far to reach.')).toBeVisible();
  expect(await at()).toBe(start);
  let before = start;
  for (const rider of await picks(now)) {
    await rider.click();
    expect(await at()).toBeLessThan(before);
    before = await at();
  }
  await part(page, 'close').click();
  await part(page, 'start').click();
  await expect.poll(at).toBe(start);
});

test('the church waits at the window, and a tap before it comes gets kind words', async ({ page }) => {
  await open(page, 'riding-a-jeepney');
  while ((await step(page).getAttribute('data-step')) !== 'watch') await finish(page, tap);
  // The clock went on, and the church is there already. Opening the game again starts the ride from the beginning.
  await part(page, 'close').click();
  await part(page, 'start').click();
  const now = step(page);
  await now.locator('[data-watch]').click();
  await expect(now.getByText('Not yet.')).toBeVisible();
  await expect(now.locator('[data-words=done]')).toBeHidden();
  await page.clock.runFor(3000);
  await expect(now.locator('[data-seen]')).toHaveText('The market');
  // However long the child waits, the church is still there.
  await page.clock.runFor(120_000);
  await expect(now.locator('[data-seen]')).toHaveText('The church');
  await now.locator('[data-watch]').click();
  await expect(now.getByText('There it is!')).toBeVisible();
});

test('a game that is closed and opened again quickly stays open, and Back still closes it', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  await page.evaluate(() => {
    document.querySelector<HTMLElement>('[data-part=close]')!.click();
    document.querySelector<HTMLElement>('[data-part=start]')!.click();
  });
  await page.waitForTimeout(300);
  await expect(page.locator('.game')).toHaveAttribute('data-open');
  await page.goBack();
  await expect(page.locator('.game')).not.toHaveAttribute('data-open');
  await expect(page).toHaveURL(/\/games\/washing-the-dishes\/$/);
});

test('the Forward button closes an open sheet and opens the game', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  await part(page, 'close').click();
  // Going back in the history comes a moment later.
  await page.waitForTimeout(300);
  await page.locator('[data-opens=before]').click();
  await expect(page.locator('dialog[open]')).toHaveCount(1);
  await page.goForward();
  await expect(step(page)).toBeVisible();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await part(page, 'close').click();
  await expect(page.locator('.game')).not.toHaveAttribute('data-open');
});

test('a game that the Forward button opened goes on after a tap, though sound waits until the finger lifts', async ({ page }) => {
  // As on a phone, where a finger that comes down doesn't allow sound yet.
  await page.addInitScript(() => {
    const resume = AudioContext.prototype.resume;
    AudioContext.prototype.resume = function () {
      return ['pointerup', 'click'].includes(window.event?.type ?? '') ? resume.call(this) : this.suspend();
    };
  });
  await page.goto('/games/washing-the-dishes/');
  await part(page, 'start').click();
  await part(page, 'close').click();
  // Going back in the history comes a moment later.
  await page.waitForTimeout(300);
  await page.goForward();
  await page.getByRole('button', { name: 'Knife' }).click();
  await expect(step(page)).toHaveAccessibleName(/^Step 2 /, { timeout: 20_000 });
});

test('words that the browser holds back wait for the first touch, however late it comes', async ({ page }) => {
  await page.addInitScript(() => {
    const resume = AudioContext.prototype.resume;
    AudioContext.prototype.resume = function () {
      return ['pointerup', 'click'].includes(window.event?.type ?? '') ? resume.call(this) : this.suspend();
    };
  });
  await page.clock.install();
  await page.goto('/games/washing-the-dishes/');
  await part(page, 'start').click();
  await part(page, 'close').click();
  // Going back in the history comes a moment later.
  await page.waitForTimeout(300);
  await page.goForward();
  const saying = step(page).locator('[data-saying]');
  await expect(saying).toBeVisible();
  await page.clock.runFor(30_000);
  await expect(saying).toBeVisible();
  // A swipe is no touch for the browser, and starts nothing.
  await part(page, 'stage').evaluate((stage) => {
    for (const type of ['pointerdown', 'pointercancel']) stage.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', bubbles: true }));
  });
  await page.clock.runFor(30_000);
  await expect(saying).toBeVisible();
  // After the touch, they are said to the end.
  await saying.click();
  await expect(page.locator('[data-saying]')).toHaveCount(0, { timeout: 20_000 });
});

test('a thing that is held while the game closes goes back', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  await finish(page, tap);
  const rice = page.getByRole('button', { name: 'Rice' });
  await rice.hover();
  await page.mouse.down();
  await page.mouse.move(200, 300, { steps: 4 });
  await expect(rice).toHaveAttribute('data-moving');
  await page.keyboard.press('Escape');
  // The Play button has the keyboard, and the finger is still down.
  await page.keyboard.press('Enter');
  await expect(rice).toBeVisible();
  await expect(rice).not.toHaveAttribute('data-moving');
  await page.mouse.move(250, 350, { steps: 4 });
  expect(await rice.evaluate((each) => each.style.translate)).toBe('');
});

test('a game that was played prints as if it were new', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  await finish(page, tap);
  await finish(page, tap);
  await page.emulateMedia({ media: 'print' });
  // Also while it is open, the replies to other answers stay off the paper.
  await expect(page.getByText('A cup is safe for you to wash.')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await part(page, 'close').click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('[data-changed], [data-found], [data-load][hidden]')).toHaveCount(0);
  await expect(page.getByText('Put the food scraps in the pail.')).toBeVisible();
});

test('a game that is printed while it is open prints as if it were new', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  await finish(page, tap);
  await finish(page, tap);
  while ((await step(page).getAttribute('data-step')) !== 'rub') await finish(page, tap);
  const now = step(page);
  await now.locator('[data-rub]').click();
  const wiped = now.locator('[data-wiped]');
  const rubbed = (await wiped.getAttribute('d'))!;
  const carried = page.locator('[data-load][hidden]');
  await expect(carried).not.toHaveCount(0);
  // As the browser does before it prints.
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  for (const load of await carried.all()) await expect(load).toBeVisible();
  for (const before of await page.locator('[data-changed] [data-before]').all()) await expect(before).toHaveCSS('visibility', 'visible');
  for (const after of await page.locator('[data-changed] [data-after]').all()) await expect(after).toHaveCSS('visibility', 'hidden');
  expect(await page.locator('[data-found]').evaluateAll((found) => found.filter((each) => getComputedStyle(each, '::before').content !== 'none').length)).toBe(0);
  await expect(wiped).toHaveCSS('display', 'none');
  const [left, top] = await now.locator('[data-tool]').evaluate((tool: HTMLElement) => [tool.offsetLeft / tool.parentElement!.clientWidth, tool.offsetTop / tool.parentElement!.clientHeight]);
  expect(left).toBeCloseTo(0.74, 1);
  expect(top).toBeCloseTo(0.7, 1);
  await expect(page.locator('.game')).toHaveAttribute('data-open');
  // The child's work is still there afterwards.
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  await page.emulateMedia({ media: 'screen' });
  await expect(wiped).toHaveAttribute('d', rubbed);
});

test('printing keeps a finished step finished, and the next one still comes', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  for (let i = 0; i < 3; i++) await finish(page, tap);
  const now = step(page);
  await tap(page, now, 'pick');
  await expect(now.locator('[data-words=done]')).toBeVisible();
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  await page.emulateMedia({ media: 'screen' });
  await expect(now.locator('[data-found]')).toHaveCount(3);
  await page.clock.runFor(30_000);
  await expect(step(page)).toHaveAccessibleName(/^Step 5 /);
});

test('a tap by a finger that slides a little picks the thing up', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  await finish(page, tap);
  const rice = page.getByRole('button', { name: 'Rice' });
  // Its arrival on the table has ended.
  await page.waitForTimeout(500);
  const [x, y] = await middle(rice);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 8, y);
  await page.mouse.up();
  await expect(rice).toHaveAttribute('aria-pressed', 'true');
  await step(page).locator('[data-place]').click();
  await expect(rice).toBeHidden();
});

test('a step goes on when a recording never comes', async ({ page }) => {
  let silent = true;
  await page.route('**/voice/games/*.mp3', (route) => (silent ? undefined : route.abort()));
  await page.clock.install();
  await page.goto('/games/washing-the-dishes/');
  await part(page, 'start').click();
  await page.getByRole('button', { name: 'Knife' }).click();
  await expect(step(page).locator('[data-words=done]')).toBeVisible();
  await page.clock.runFor(20_000);
  await expect(step(page)).toHaveAccessibleName(/^Step 2 /);
  silent = false;
});

test('a step goes on when the browser can\'t play its recording', async ({ page }) => {
  // As on a computer without a working sound device, where a recording starts and never ends.
  await page.addInitScript(() => {
    AudioContext.prototype.resume = function () {
      return this.suspend();
    };
  });
  await page.clock.install();
  await page.goto('/games/washing-the-dishes/');
  await part(page, 'start').click();
  await page.getByRole('button', { name: 'Knife' }).click();
  await expect(step(page).locator('[data-words=done] [data-saying]')).toBeVisible();
  await page.clock.runFor(30_000);
  await expect(step(page)).toHaveAccessibleName(/^Step 2 /);
});

test('a game opens and goes on in a browser without Web Audio', async ({ page }) => {
  await page.addInitScript(() => void Reflect.deleteProperty(window, 'AudioContext'));
  await page.clock.install();
  await page.goto('/games/washing-the-dishes/');
  await part(page, 'start').click();
  await page.getByRole('button', { name: 'Knife' }).click();
  await expect(step(page).locator('[data-words=done]')).toBeVisible();
  await page.clock.runFor(30_000);
  await expect(step(page)).toHaveAccessibleName(/^Step 2 /);
});

test('a thing that is put in its place during a drag is put there only once', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  for (let i = 0; i < 2; i++) await finish(page, tap);
  const soap = page.getByRole('button', { name: 'Dish soap' });
  const ends = await soap.evaluate((each) => {
    const now = each.closest('[data-step]')!;
    const place = now.querySelector<HTMLElement>('[data-place]')!;
    const { x, y, width, height } = place.getBoundingClientRect();
    each.setPointerCapture = () => {};
    const send = (type: string, by: number) => each.dispatchEvent(new PointerEvent(type, { pointerId: 5, clientX: x + width / 2 + by, clientY: y + height / 2, bubbles: true }));
    // Each time that words are shown is one change, also when they are the same words.
    const shown = new MutationObserver(() => {});
    shown.observe(now, { attributeFilter: ['data-shows'] });
    send('pointerdown', 30);
    send('pointermove', 0);
    place.click();
    send('pointerup', 0);
    return shown.takeRecords().length;
  });
  expect(ends).toBe(1);
  await expect(soap).toBeHidden();
});

test('a rubbing sound that loads after the last rub stays silent', async ({ page }) => {
  await page.addInitScript(() => {
    const loops: number[] = ((window as unknown as { loops: number[] }).loops = []);
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...when) {
      if (this.loop) loops.push(this.buffer!.duration);
      start.apply(this, when);
    };
  });
  const loops = () => page.evaluate(() => (window as unknown as { loops: number[] }).loops.length);
  let send = () => {};
  const held = new Promise<void>((go) => (send = go));
  await page.route(/\/scrub[^/]*\.mp3$/, async (route) => {
    await held;
    await route.continue();
  });
  await open(page, 'washing-the-dishes');
  await page.locator('[data-layer=music]').click();
  while ((await step(page).getAttribute('data-step')) !== 'rub') await finish(page, tap);
  const before = await loops();
  await step(page).locator('[data-rub]').click();
  await page.clock.runFor(500);
  const came = page.waitForResponse(/\/scrub[^/]*\.mp3$/);
  send();
  await (await came).finished();
  await page.waitForTimeout(300);
  expect(await loops()).toBe(before);
  // The next rub is heard.
  await step(page).locator('[data-rub]').click();
  await expect.poll(loops).toBe(before + 1);
});

test('a rubbing sound that can\'t be loaded is not asked for with every move', async ({ page }) => {
  let asked = 0;
  // Not a sound, so it fails without a message from the browser.
  await page.route(/\/scrub[^/]*\.mp3$/, (route) => {
    asked++;
    return route.fulfill({ body: 'x' });
  });
  await open(page, 'washing-the-dishes');
  while ((await step(page).getAttribute('data-step')) !== 'rub') await finish(page, tap);
  await step(page).locator('[data-rub]').evaluate(async (thing) => {
    const { x, y, width, height } = thing.getBoundingClientRect();
    thing.setPointerCapture = () => {};
    const send = (type: string) => thing.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: x + width / 2, clientY: y + height / 2, bubbles: true }));
    send('pointerdown');
    for (let i = 0; i < 40; i++) {
      await new Promise((go) => setTimeout(go, 20));
      send('pointermove');
    }
    send('pointerup');
  });
  expect(asked).toBeGreaterThan(0);
  expect(asked).toBeLessThan(6);
});

test('the sound of a finished step is loaded before the step is done', async ({ page }) => {
  const asked = page.waitForRequest(/\/done[^/]*\.mp3$/);
  await open(page, 'washing-the-dishes');
  await asked;
  await expect(step(page).locator('[data-words=done]')).toBeHidden();
});

test('the tool is under the finger, also near the edge of the scene', async ({ page }) => {
  // It plays the whole game, and GitHub's machines draw it without a graphics card.
  test.slow();
  await open(page, 'washing-the-dishes');
  while (!(await step(page).locator('[data-rub=box]').count())) await finish(page, tap);
  const away = await step(page).locator('[data-rub]').evaluate((thing) => {
    const { x, y, width, height } = thing.getBoundingClientRect();
    const tool = thing.parentElement!.querySelector<HTMLElement>('[data-tool]')!;
    const scene = tool.parentElement!;
    thing.setPointerCapture = () => {};
    return [0.02, 0.98].map((across) => {
      const clientX = x + width * across;
      for (const type of ['pointerdown', 'pointerup']) thing.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX, clientY: y + height / 2, bubbles: true }));
      return Math.abs(scene.getBoundingClientRect().left + scene.clientLeft + tool.offsetLeft - clientX);
    });
  });
  for (const pixels of away) expect(pixels).toBeLessThan(2);
});

test('a thing that is grabbed again at once can still be dropped on its place', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  await finish(page, tap);
  const rice = page.getByRole('button', { name: 'Rice' });
  const send = (types: string[], onPlace: boolean) => rice.evaluate((each, { types, onPlace }) => {
    each.setPointerCapture = () => {};
    const box = (onPlace ? document.querySelector('[data-step][data-now] [data-place]')! : each).getBoundingClientRect();
    const by = onPlace ? 0 : 30;
    for (const type of types) each.dispatchEvent(new PointerEvent(type, { pointerId: 5, clientX: box.x + box.width / 2 + (type === 'pointerdown' ? 0 : by), clientY: box.y + box.height / 2, bubbles: true }));
  }, { types, onPlace });
  await send(['pointerdown', 'pointermove', 'pointerup', 'pointerdown', 'pointermove'], false);
  await page.clock.runFor(200);
  await send(['pointerup'], true);
  await expect(rice).toBeHidden();
});

test('a thing that is let go anywhere else goes back', async ({ page }) => {
  await open(page, 'washing-the-dishes');
  await finish(page, tap);
  const rice = page.getByRole('button', { name: 'Rice' });
  await expect(rice).toBeVisible();
  // Its arrival on the table has ended.
  await page.waitForTimeout(500);
  const from = await middle(rice);
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(from[0] + 60, from[1] - 60, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => middle(rice)).toEqual(from);
});

test.describe('without a script', () => {
  test.use({ javaScriptEnabled: false });
  test('every step can be read', async ({ page }) => {
    await page.goto('/games/washing-the-dishes/');
    await expect(part(page, 'start')).toBeHidden();
    await expect(page.getByText('Put a little soap on the wet sponge.')).toBeVisible();
    await expect(page.getByText('Soap lifts the oil off the plate.')).toBeVisible();
    await expect(page.getByText('Stay beside your child the whole time.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Before you play' })).toBeHidden();
  });
});

test('every step can be read when the script never arrives', async ({ page }) => {
  // Empty, so it does nothing without a message from the browser.
  await page.route(/\.js$/, (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.goto('/games/washing-the-dishes/');
  await expect(part(page, 'start')).toBeHidden();
  await expect(page.getByText('Put a little soap on the wet sponge.')).toBeVisible();
  await expect(page.getByText('Stay beside your child the whole time.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Before you play' })).toBeHidden();
});

test('the games are easy to find', async ({ page }) => {
  await page.goto('/subjects/life-skills/');
  const card = page.locator('.game-card').filter({ hasText: 'Make It Squeak!' });
  // Every part of the card has a row of its own.
  const rows = await card.locator('> *').evaluateAll((parts) => parts.map((each) => each.getBoundingClientRect()).map(({ top, bottom }) => [top, bottom]));
  for (const [i, [top]] of rows.entries()) if (i) expect(top).toBeGreaterThanOrEqual(rows[i - 1][1]);
  await page.getByRole('link', { name: 'Make It Squeak!' }).click();
  await expect(page).toHaveURL(/\/games\/washing-the-dishes\/$/);
  await page.getByRole('link', { name: 'All games' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Games' })).toBeVisible();
});
