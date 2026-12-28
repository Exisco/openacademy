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
