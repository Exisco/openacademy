import { defineConfig, devices } from '@playwright/test';

/** Uses the built site in a real browser, served by Cloudflare's own server. Build the site first. */
const port = 4329;
export default defineConfig({
  testDir: 'tests/browser',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${port}` },
  // Most families use a phone. Games are touched, dragged and heard, so they also run on a computer, and on GitHub in the browser engine of iPhones.
  projects: [
    { name: 'phone', use: devices['Pixel 7'] },
    { name: 'computer', use: devices['Desktop Chrome'], testMatch: 'games.spec.ts' },
    ...(process.env.CI ? [{ name: 'iPhone', use: devices['iPhone 14'], testMatch: 'games.spec.ts' }] : []),
  ],
  fullyParallel: true,
  webServer: { command: `npx wrangler dev --port ${port}`, url: `http://localhost:${port}`, reuseExistingServer: false, timeout: 60_000 },
});
