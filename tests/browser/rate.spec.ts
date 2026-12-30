import { expect, test } from '@playwright/test';

test('a parent can send a score, and is asked again only next month', async ({ page }) => {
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
  await expect(page.getByRole('alert')).toContainText("hasn't reached us");
  status = 204;
  await button.click();
  await expect(page.getByRole('heading', { name: 'Thank you!' })).toBeVisible();
  await expect(button).toBeHidden();
  expect(sent).toEqual({ who: 'parent', score: 9 });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Thank you!' })).toBeVisible();
});

test('from Grade 3, a lesson has only a small link that names adults', async ({ page }) => {
  await page.goto('/lessons/words-with-blends/');
  await expect(page.getByRole('link', { name: 'Rate Mulat', exact: true })).toHaveCount(0);
  await expect(page.locator('.lesson-after').getByRole('link', { name: 'For parents and teachers: rate Mulat' })).toBeVisible();
});
