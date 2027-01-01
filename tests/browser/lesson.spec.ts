import { expect, test } from '@playwright/test';

test('a child can go through a lesson step by step', async ({ page }) => {
  await page.goto('/lessons/count-to-100/');
  await page.locator('[data-set-mode="steps"]').click();
  const count = page.locator('#step-count');
  const first = await count.textContent();
  expect(first).toMatch(/1/);
  await page.locator('#step-next').click();
  await expect(count).not.toHaveText(first!);
  await page.locator('#step-back').click();
  await expect(count).toHaveText(first!);
  await page.locator('#step-close').click();
  await expect(page.locator('[data-set-mode="full"]')).toBeVisible();
});

test('search finds a lesson and opens it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /search/i }).first().click();
  await page.getByRole('searchbox').or(page.getByRole('combobox')).first().fill('count to 100');
  await page.getByRole('link', { name: /count to 100/i }).first().click();
  await expect(page).toHaveURL(/\/lessons\/count-to-100\//);
});

test('a teacher sees the shapes, the protractor and the grid that they typed', async ({ page }) => {
  // The teacher area is closed until the owner opens it, so this stands in for its server.
  const teacher = { uid: 'test', email: 'teacher@example.com', status: 'active', name: 'Test Teacher', region: 'Region VII', teachingStatus: 'public' };
  await page.route('**/api/teachers/**', (route) => {
    const path = new URL(route.request().url()).pathname.split('/').at(-1);
    if (path === 'session') return route.fulfill({ json: { state: 'signed-in', teacher } });
    return route.request().method() === 'GET' ? route.fulfill({ json: [] }) : route.fulfill({ status: 204 });
  });
  await page.goto('/teachers/#write-quadrilaterals');
  const picture = (line: string) => `\`\`\`picture\n${line}\n\`\`\``;
  await page.getByLabel('Explanation').fill(['shapes rhombus kite', 'protractor 60', 'protractor 60 left', 'protractor 62', 'grid 10 6 A:1,1/3,1/1,4 line:5,0/5,6'].map(picture).join('\n\n'));
  await page.getByRole('button', { name: 'See it as a child will' }).click();
  const drawn = page.locator('.lesson').getByRole('img');
  await expect(drawn).toHaveCount(4);
  await expect(drawn.nth(0)).toHaveAccessibleName('A: rhombus; B: kite');
  await expect(drawn.nth(1)).toHaveAccessibleName(/60-degree angle that opens from the right/);
  await expect(drawn.nth(2)).toHaveAccessibleName(/60-degree angle that opens from the left/);
  await expect(drawn.nth(3)).toHaveAccessibleName(/^A grid 10 squares wide and 6 high.*Shape A, corners at 1, 1; 3, 1; 1, 4\. A dashed line from 5, 0 to 5, 6$/);
  // The squares, shape A and the mirror line.
  await expect(drawn.nth(3).locator('path')).toHaveCount(3);
  await expect(drawn.nth(3).locator('path[stroke-dasharray]')).toHaveCount(1);
  for (const image of await drawn.all()) await expect(image).toBeVisible();
  // Wide enough on a phone to read the numbers.
  expect((await drawn.nth(1).boundingBox())!.width).toBeGreaterThan(250);
  await expect(page.locator('.lesson .field-error')).toContainText('ends in 0 or 5');
});
