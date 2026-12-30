import { expect, test } from '@playwright/test';

test('a parent asks for new lessons by email and confirms', async ({ page }) => {
  // Stands in for our server and Resend, so no email is sent. tests/site/new-lessons.test.ts tries the real server.
  const asked: unknown[] = [];
  await page.route('**/api/new-lessons/**', (route) => {
    asked.push([new URL(route.request().url()).pathname, JSON.parse(route.request().postData()!)]);
    return route.fulfill({ status: 204 });
  });
  await page.goto('/new-lessons/');
  const send = page.getByRole('button', { name: 'Email me new lessons' });
  await send.click();
  await expect(page.getByText('Choose at least one grade.')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Grade 1', exact: true }).check();
  await page.getByLabel('Your email address').fill('ana@example.com');
  await send.click();
  await expect(page.getByRole('heading', { name: 'Check your inbox' })).toBeVisible();

  await page.goto('/new-lessons/#confirm-made.up');
  await expect(page.getByRole('heading', { name: 'Confirm your email' })).toBeVisible();
  // A phone can load the page again before the parent presses the button.
  await page.reload();
  await page.getByRole('button', { name: 'Yes, send me new lessons' }).click();
  await expect(page.getByRole('heading', { name: 'You\'re on the list' })).toBeVisible();
  await expect(page).toHaveURL(/\/new-lessons\/$/);
  expect(asked).toEqual([
    ['/api/new-lessons/ask', { email: 'ana@example.com', grades: ['grade-1'], language: 'en' }],
    ['/api/new-lessons/confirm', { token: 'made.up' }],
  ]);
});

test('a parent whose link has run out lands in the form', async ({ page }) => {
  await page.route('**/api/new-lessons/**', (route) => route.fulfill({ status: 410 }));
  await page.goto('/new-lessons/#confirm-made.up');
  await page.getByRole('button', { name: 'Yes, send me new lessons' }).press('Enter');
  await expect(page.getByText('This link has run out.')).toBeVisible();
  await expect(page.getByRole('checkbox').first()).toBeFocused();
});
