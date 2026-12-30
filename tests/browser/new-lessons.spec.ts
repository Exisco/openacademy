import { expect, test } from '@playwright/test';

test('a parent asks for new lessons by email and confirms', async ({ page }) => {
  // Stands in for our server and Resend, so no email is sent. tests/site/new-lessons.test.ts tries the real server.
  const asked: unknown[] = [];
  await page.route('**/api/subscription*', (route) => {
    asked.push([new URL(route.request().url()).pathname, JSON.parse(route.request().postData()!)]);
    return route.fulfill({ status: 202 });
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
    ['/api/subscription-requests', { email: 'ana@example.com', grades: ['grade-1'], language: 'en' }],
    ['/api/subscriptions', { token: 'made.up' }],
  ]);
});

test('what we count says in every language which forms keep something of an internet address', async ({ page }) => {
  for (const [path, words] of [['', 'the form that asks for new lessons by email, and the forms in the teacher area.'], ['/fil', 'at ang mga form sa bahagi para sa mga guro.'], ['/ceb', 'ug ang mga form sa bahin para sa mga magtutudlo.']]) {
    await page.goto(`${path}/what-we-count/`);
    await expect(page.getByText(words)).toBeVisible();
  }
});

test('a parent who pressed the confirm button too often reads when to try again', async ({ page }) => {
  await page.route('**/api/subscription*', (route) => route.fulfill({ status: 429 }));
  await page.goto('/new-lessons/#confirm-made.up');
  await page.getByRole('button', { name: 'Yes, send me new lessons' }).click();
  await expect(page.getByText('We\'ve had many requests from you or your internet connection. Try again in an hour.')).toBeVisible();
});

test('a parent whose address is locked for the day reads when to try again, and that a new link will not help', async ({ page }) => {
  await page.route('**/api/subscription*', (route) => route.fulfill({ status: 423 }));
  await page.goto('/new-lessons/#confirm-made.up');
  await page.getByRole('button', { name: 'Yes, send me new lessons' }).click();
  await expect(page.getByText('This email address was confirmed or tried too often today. Try again after the next 8 AM, Philippine time. A new link won\'t work before then either.')).toBeVisible();
});

test('a parent whose link has run out lands in the form', async ({ page }) => {
  await page.route('**/api/subscription*', (route) => route.fulfill({ status: 410 }));
  await page.goto('/new-lessons/#confirm-made.up');
  await page.getByRole('button', { name: 'Yes, send me new lessons' }).press('Enter');
  await expect(page.getByText('This link has run out.')).toBeVisible();
  await expect(page.getByRole('checkbox').first()).toBeFocused();
});
