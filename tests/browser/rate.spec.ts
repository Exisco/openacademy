import { expect, test } from '@playwright/test';

test('a parent can send a score, and is then left alone for three months', async ({ page }) => {
  let sent: unknown;
  let status = 500;
  // Stands in for the server, whose own test is in tests/site/count.test.ts.
  await page.route('**/api/ratings', (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ status });
  });
  const opinions: unknown[] = [];
  await page.route('**/api/lesson-ratings', (route) => {
    opinions.push(route.request().postDataJSON());
    return route.fulfill({ status: 201 });
  });
  await page.goto('/lessons/count-to-100/');
  const rating = page.getByRole('dialog');
  await page.getByRole('link', { name: 'Not really' }).click();
  await expect(rating.getByRole('heading', { name: 'Thanks for telling us' })).toBeVisible();
  // Changing their mind opens it again, but only the first answer counts.
  await rating.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('link', { name: 'Yes, it did' }).click();
  await expect(rating.getByRole('heading', { name: "We're glad it helped!" })).toBeVisible();
  const button = rating.getByRole('button', { name: 'Send my rating' });
  await button.click();
  expect(sent).toBeUndefined();
  // The button they pressed already said who they are.
  await expect(rating.getByText('Who are you?')).toBeHidden();
  await rating.getByRole('radio', { name: '9', exact: true }).check();
  await button.click();
  await expect(rating.getByRole('alert')).toContainText("can't tell if your score reached us");
  status = 201;
  await button.click();
  await expect(rating.getByRole('heading', { name: 'Thank you!' })).toBeVisible();
  await expect(rating.getByText('One more question')).toBeHidden();
  await expect(rating.getByRole('heading', { name: 'Tell other parents about Mulat' })).toBeVisible();
  await expect(rating.getByRole('heading', { name: 'Tell other teachers about Mulat' })).toBeHidden();
  expect(sent).toEqual({ who: 'parent', score: 9 });
  expect(opinions).toEqual([{ lesson: 'count-to-100', who: 'parent', answer: 'no' }]);
  await rating.getByRole('button', { name: 'Back to the lesson' }).click();
  await expect(page).toHaveURL(/\/lessons\/count-to-100\/$/);
  await expect(page.locator('[data-ask-to-rate]')).toBeHidden();
  await expect(page.locator('.lesson-adult h2')).toBeFocused();
  await page.clock.setFixedTime(Date.now() + 80 * 86_400_000);
  await page.goto('/lessons/count-to-100/');
  await expect(page.locator('[data-ask-to-rate]')).toBeHidden();
  await page.clock.setFixedTime(Date.now() + 91 * 86_400_000);
  await page.goto('/lessons/where-is-miso/');
  await expect(page.locator('[data-ask-to-rate]')).toBeVisible();
});

test('a lesson whose answer was counted does not ask again, but others do', async ({ page }) => {
  let status = 500;
  await page.route('**/api/lesson-ratings', (route) => route.fulfill({ status }));
  await page.goto('/lessons/count-to-100/');
  const refused = page.waitForResponse('**/api/lesson-ratings');
  await page.getByRole('link', { name: 'Not really' }).click();
  await refused;
  await expect.poll(() => page.evaluate(() => localStorage.getItem('rated-lessons'))).toBe('');
  // The answer was lost, so they can give it again.
  await page.goto('/lessons/count-to-100/');
  await expect(page.locator('[data-ask-to-rate]')).toBeVisible();
  status = 201;
  await page.getByRole('link', { name: 'Not really' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('[data-ask-to-rate]')).toBeVisible();
  // Until the page has handled the reply, the id ends in a question mark.
  await expect.poll(() => page.evaluate(() => localStorage.getItem('rated-lessons'))).toBe('count-to-100');
  await page.goto('/lessons/where-is-miso/');
  await expect(page.locator('[data-ask-to-rate]')).toBeVisible();
  await page.goto('/lessons/count-to-100/');
  await expect(page.locator('[data-ask-to-rate]')).toBeHidden();
});

test('an answer still on its way when they leave the lesson is not asked for again', async ({ page }) => {
  let sent = 0;
  // The server never replies while the page is open.
  await page.route('**/api/lesson-ratings', () => { sent += 1; });
  await page.goto('/lessons/count-to-100/');
  await page.getByRole('link', { name: 'Yes, it did' }).click();
  await expect.poll(() => sent).toBe(1);
  await page.goto('/lessons/where-is-miso/');
  await expect(page.locator('[data-ask-to-rate]')).toBeVisible();
  await page.goto('/lessons/count-to-100/');
  await expect(page.locator('[data-ask-to-rate]')).toBeHidden();
});

test('an answer counts when its page opens in a new tab', async ({ page }) => {
  const opinions: unknown[] = [];
  await page.route('**/api/lesson-ratings', (route) => {
    opinions.push(route.request().postDataJSON());
    return route.fulfill({ status: 201 });
  });
  await page.goto('/lessons/count-to-100/');
  await page.getByRole('link', { name: 'Yes, I would' }).click({ modifiers: ['ControlOrMeta'] });
  await expect.poll(() => opinions).toEqual([{ lesson: 'count-to-100', who: 'teacher', answer: 'yes' }]);
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('a score that arrives after the window is closed puts the card away', async ({ page }) => {
  let answer = () => {};
  const answered = new Promise<void>((done) => { answer = done; });
  await page.route('**/api/ratings', async (route) => {
    await answered;
    await route.fulfill({ status: 201 });
  });
  await page.goto('/lessons/count-to-100/');
  await page.getByRole('link', { name: 'Yes, it did' }).click();
  const rating = page.getByRole('dialog');
  await rating.getByRole('radio', { name: '7', exact: true }).check();
  await rating.getByRole('button', { name: 'Send my rating' }).click();
  await expect(rating.getByText('Sending your score.')).toBeVisible();
  await rating.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('[data-ask-to-rate]')).toBeVisible();
  answer();
  await expect(page.locator('[data-ask-to-rate]')).toBeHidden();
});

test('the page for rating starts empty again, and asks only happy people to share', async ({ page }) => {
  await page.route('**/api/ratings', (route) => route.fulfill({ status: 201 }));
  await page.goto('/rate-mulat/');
  const button = page.getByRole('button', { name: 'Send my rating' });
  await page.getByRole('radio', { name: /parent/ }).check();
  await page.getByRole('radio', { name: '8', exact: true }).check();
  await button.click();
  await expect(page.getByRole('heading', { name: 'Thank you!' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Share on Facebook' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Back to the lesson' })).toBeHidden();
  // Someone else on the same device can still rate, and isn't thanked for a score they never gave.
  await page.goto('/');
  await page.goBack();
  await expect(button).toBeVisible();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await page.reload();
  await expect(button).toBeVisible();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Thank you!' })).toBeHidden();
});

// Once the lesson is open, the only script still to come is the one of the questions.
for (const [missing, address] of [['questions', '**/rate-mulat/'], ['script of the questions', '**/assets/*.js*']]) test(`without the ${missing}, the window says so, stays over the lesson and can try again`, async ({ page }) => {
  await page.goto('/lessons/count-to-100/');
  let first = true;
  await page.route(address, (route) => {
    const fails = first;
    first = false;
    return fails ? route.abort() : route.continue();
  });
  await page.getByRole('link', { name: 'Yes, I would' }).click();
  const rating = page.getByRole('dialog');
  await expect(rating.getByRole('status')).toContainText("The question didn't load.");
  await expect(rating.getByRole('link', { name: 'Open the question in a new tab' })).toHaveAttribute('target', '_blank');
  await expect(page).toHaveURL(/\/lessons\/count-to-100\/$/);
  await rating.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('link', { name: 'Yes, I would' }).click();
  await expect(rating.getByRole('button', { name: 'Send my rating' })).toBeVisible();
  await expect(rating.getByText("The question didn't load.")).toBeHidden();
  await expect(rating.getByText('Getting the question ready')).toBeHidden();
});

test('in the window, arrow keys choose a score and leave the steps alone', async ({ page }) => {
  await page.goto('/lessons/count-to-100/');
  await page.locator('[data-set-mode="steps"]').click();
  await expect(page.locator('[data-ask-to-rate]')).toBeHidden();
  while (await page.locator('#step-next').isVisible()) await page.locator('#step-next').click();
  await page.getByRole('link', { name: 'Yes, it did' }).click();
  await page.getByRole('radio', { name: '5', exact: true }).check();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('radio', { name: '4', exact: true })).toBeChecked();
  // A click on plain words takes the focus out of the questions.
  const step = await page.locator('#step-count').textContent();
  await page.getByText('One more question').click();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#step-count')).toHaveText(step!);
  await page.keyboard.press('Escape');
  await expect(page.locator('.rate-window')).toBeHidden();
  await expect(page.locator('.lesson')).toHaveAttribute('data-mode', 'steps');
  await expect(page.locator('[data-ask-to-rate]')).toBeVisible();
});

test('"Not now" hides the invitation on every lesson for a week', async ({ page }) => {
  await page.goto('/lessons/count-to-100/');
  const invitation = page.getByRole('link', { name: 'Yes, it did' });
  await expect(invitation).toBeVisible();
  await page.getByRole('button', { name: 'Not now' }).click();
  await expect(invitation).toBeHidden();
  await page.goto('/lessons/where-is-miso/');
  await expect(page.locator('[data-ask-to-rate]')).toBeHidden();
  await page.clock.setFixedTime(Date.now() + 6 * 86_400_000);
  await page.reload();
  await expect(page.locator('[data-ask-to-rate]')).toBeHidden();
  await page.clock.setFixedTime(Date.now() + 8 * 86_400_000);
  await page.reload();
  await expect(invitation).toBeVisible();
  await page.goto('/rate-mulat/');
  await expect(page.getByRole('button', { name: 'Send my rating' })).toBeVisible();
});

test('a page that the browser kept looks again whether to ask', async ({ page }) => {
  await page.goto('/lessons/count-to-100/');
  const invitation = page.locator('[data-ask-to-rate]');
  await expect(invitation).toBeVisible();
  // Stands in for Back after a score, because the test browser keeps no pages.
  await page.evaluate(() => {
    localStorage.setItem('rated-mulat', new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10));
    dispatchEvent(new Event('pageshow'));
  });
  await expect(invitation).toBeHidden();
});

test('the invitation fits a small phone, and "Not now" keeps the place in the steps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/ceb/lessons/count-to-100/');
  await page.locator('[data-set-mode="steps"]').click();
  while (await page.locator('#step-next').isVisible()) await page.locator('#step-next').click();
  const box = (await page.locator('[data-ask-to-rate]').boundingBox())!;
  for (const link of await page.locator('[data-ask-to-rate] a').all()) {
    const { x, width } = (await link.boundingBox())!;
    expect(x + width).toBeLessThan(box.x + box.width);
    expect(await link.evaluate((one) => one.scrollWidth <= one.clientWidth)).toBe(true);
  }
  await page.getByRole('button', { name: 'Dili sa karon' }).click();
  await expect(page.locator('.lesson-adult h2')).toBeFocused();
});

test('says that a score is on its way', async ({ page }) => {
  let answer = () => {};
  const answered = new Promise<void>((done) => { answer = done; });
  await page.route('**/api/ratings', async (route) => {
    await answered;
    await route.fulfill({ status: 201 });
  });
  await page.goto('/rate-mulat/');
  await page.getByRole('radio', { name: /teacher/ }).check();
  await page.getByRole('radio', { name: '9', exact: true }).check();
  await page.getByRole('button', { name: 'Send my rating' }).click();
  await expect(page.getByText('Sending your score.')).toBeVisible();
  answer();
  await expect(page.getByRole('heading', { name: 'Thank you!' })).toBeVisible();
});

test('the chosen score can be seen in high contrast', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/rate-mulat/');
  await page.getByRole('radio', { name: '9', exact: true }).check();
  await expect(page.locator('.rate-score:has(:checked)')).toHaveCSS('border-top-width', '6px');
  await expect(page.locator('.rate-score:not(:has(:checked))').first()).toHaveCSS('border-top-width', '2px');
});

test('every lesson and Kindergarten book asks both parents and teachers', async ({ page }) => {
  for (const lesson of ['words-with-blends', 'who-helps-us']) {
    await page.goto(`/lessons/${lesson}/`);
    await expect(page.locator('[data-ask-to-rate] a')).toHaveText(['Yes, it did', 'Not really', 'Yes, I would', 'Not yet']);
  }
});
