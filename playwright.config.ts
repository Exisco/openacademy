import { defineConfig, devices } from '@playwright/test';

/** Uses the built site in a real browser, served by Cloudflare's own server. Build the site first. */
const port = 4329;
export default defineConfig({
  testDir: 'tests/browser',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${port}` },
  // Most families use a phone.
  projects: [{ name: 'phone', use: devices['Pixel 7'] }],
  webServer: { command: `npx wrangler dev --port ${port}`, url: `http://localhost:${port}`, reuseExistingServer: false, timeout: 60_000 },
});
