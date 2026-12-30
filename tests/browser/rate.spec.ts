import { expect, test } from '@playwright/test';

test('a parent can send a score, and is then left alone for three months', async ({ page }) => {
  let sent: unknown;
  let status = 500;
  // Stands in for the server, whose own test is in tests/site/count.test.ts.
  await page.route('**/api/feedback', (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ status });
  });
  await page.goto('/lessons/count-to-100/');
  await page.getByRole('link', { name: 'Rate Mulat', exact: true }).click();
  await expect(page).toHaveURL(/\/rate-mulat\/$/);
  const button = page.getByRole('button', { name: 'Send my score' });
  await button.click();
  expect(sent).toBeUndefined();
  await page.getByRole('radio', { name: /parent/ }).check();
  await page.getByRole('radio', { name: '9', exact: true }).check();
  await button.click();
  await expect(page.getByRole('alert')).toContainText("can't tell if your score reached us");
  status = 204;
  await button.click();
  await expect(page.getByRole('heading', { name: 'Thank you!' })).toBeVisible();
  await expect(button).toBeHidden();
  expect(sent).toEqual({ who: 'parent', score: 9 });
  // Someone else on the same device can still rate, and isn't thanked for a score they never gave.
  await page.goto('/');
  await page.goBack();
  await expect(button).toBeVisible();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await page.reload();
  await expect(button).toBeVisible();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Thank you!' })).toBeHidden();
  await page.clock.setFixedTime(Date.now() + 80 * 86_400_000);
  await page.goto('/lessons/count-to-100/');
  await expect(page.locator('[data-ask-to-rate]')).toBeHidden();
  await page.clock.setFixedTime(Date.now() + 91 * 86_400_000);
  await page.reload();
  await expect(page.locator('[data-ask-to-rate]')).toBeVisible();
});

test('"Not now" hides the invitation on every lesson for a week', async ({ page }) => {
  await page.goto('/lessons/count-to-100/');
  const invitation = page.getByRole('link', { name: 'Rate Mulat', exact: true });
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
  // The page itself stays open to them.
  await invitation.click();
  await expect(page.getByRole('button', { name: 'Send my score' })).toBeVisible();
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
  const box = (await page.locator('.lesson-adult').boundingBox())!;
  const link = (await page.getByRole('link', { name: 'Hatagi og score ang Mulat', exact: true }).boundingBox())!;
  expect(link.x + link.width).toBeLessThan(box.x + box.width);
  await page.getByRole('button', { name: 'Dili sa karon' }).click();
  await expect(page.locator('.lesson-adult h2')).toBeFocused();
});

test('says that a score is on its way', async ({ page }) => {
  let answer = () => {};
  const answered = new Promise<void>((done) => { answer = done; });
  await page.route('**/api/feedback', async (route) => {
    await answered;
    await route.fulfill({ status: 204 });
  });
  await page.goto('/rate-mulat/');
  await page.getByRole('radio', { name: /teacher/ }).check();
  await page.getByRole('radio', { name: '9', exact: true }).check();
  await page.getByRole('button', { name: 'Send my score' }).click();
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

test('from Grade 3, a lesson has only a small link that names adults', async ({ page }) => {
  await page.goto('/lessons/words-with-blends/');
  await expect(page.getByRole('link', { name: 'Rate Mulat', exact: true })).toHaveCount(0);
  await expect(page.locator('.lesson-after').getByRole('link', { name: 'For parents and teachers: rate Mulat' })).toBeVisible();
});
