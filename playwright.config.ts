/** Plays the games in real browsers: `npm run test:browser`. GitHub also uses the engine of iPhones. */
import { defineConfig, devices } from '@playwright/test';

const port = 4329;
export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  timeout: 60_000,
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}` },
  projects: [
    { name: 'computer', use: devices['Desktop Chrome'] },
    { name: 'Android phone', use: devices['Pixel 7'] },
    ...(process.env.CI ? [{ name: 'iPhone', use: devices['iPhone 14'] }] : []),
  ],
  // Without this variable, Astro moves the server to the background when an AI agent starts it, and the tests lose it.
  webServer: { command: `npx astro preview --port ${port}`, env: { ASTRO_PREVIEW_BACKGROUND: '1' }, port, reuseExistingServer: !process.env.CI },
});
