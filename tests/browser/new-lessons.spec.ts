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
  await expect(page.getByText('Tick the box to agree first.')).toBeVisible();
  await page.getByRole('checkbox', { name: 'I have read the privacy notice' }).check();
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

test('a parent pauses the emails until a day they choose, or starts them again', async ({ page }) => {
  const asked: unknown[] = [];
  await page.route('**/api/pauses', (route) => {
    asked.push([route.request().method(), JSON.parse(route.request().postData()!)]);
    return route.fulfill({ status: 201 });
  });
  const until = new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10);
  await page.goto('/new-lessons/#pause-made.up');
  const pause = page.getByRole('button', { name: 'Pause the emails' });
  await page.getByLabel('Start again on').fill('2020-01-01');
  await pause.click();
  await expect(page.getByText('Choose a day from tomorrow to six months from now.')).toBeVisible();
  await page.getByLabel('Start again on').fill(until);
  await pause.click();
  await expect(page.getByRole('heading', { name: 'Your emails are paused' })).toBeVisible();
  await expect(page.getByText(`They start again on ${new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(until))}.`)).toBeVisible();
  await expect(page).toHaveURL(/\/new-lessons\/$/);
  await page.goto('/new-lessons/#pause-made.up');
  await page.getByRole('button', { name: 'Start them again now' }).click();
  await expect(page.getByRole('heading', { name: 'Your emails are on again' })).toBeVisible();
  expect(asked).toEqual([['POST', { link: 'made.up', until }], ['DELETE', { link: 'made.up' }]]);
});

test('what we count says in every language which forms keep something of an internet address', async ({ page }) => {
  for (const [path, words] of [['', 'the forms that ask for new lessons by email or pause them, and the forms in the teacher area.'], ['/fil', 'at ang mga form sa bahagi para sa mga guro.'], ['/ceb', 'ug ang mga form sa bahin para sa mga magtutudlo.']]) {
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

test('a parent who changed a pause too often reads about that, and not about confirming', async ({ page }) => {
  await page.route('**/api/pauses', (route) => route.fulfill({ status: 423 }));
  await page.goto('/new-lessons/#pause-made.up');
  await page.getByRole('button', { name: 'Pause the emails' }).click();
  await expect(page.getByText('There were too many changes to the emails today. Try again after the next 8 AM, Philippine time.')).toBeVisible();
});

test('a parent who stopped all emails lands in the form when they use an old pause link', async ({ page }) => {
  await page.route('**/api/pauses', (route) => route.fulfill({ status: 409 }));
  await page.goto('/new-lessons/#pause-made.up');
  await page.getByRole('button', { name: 'Start them again now' }).click();
  await expect(page.getByText('You stopped all our emails. To get them again, fill in this form.')).toBeVisible();
  await expect(page.getByRole('checkbox').first()).toBeFocused();
  await expect(page).toHaveURL(/\/new-lessons\/$/);
});

test('a parent whose link has run out lands in the form', async ({ page }) => {
  await page.route('**/api/subscription*', (route) => route.fulfill({ status: 410 }));
  await page.goto('/new-lessons/#confirm-made.up');
  await page.getByRole('button', { name: 'Yes, send me new lessons' }).press('Enter');
  await expect(page.getByText('This link has run out.')).toBeVisible();
  await expect(page.getByRole('checkbox').first()).toBeFocused();
});
