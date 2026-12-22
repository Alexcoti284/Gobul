import { defineConfig } from "@playwright/test";

// Runs against a working app with its database (see README). The tests create
// their own accounts and delete them at the end.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    channel: process.env.CI ? undefined : "chrome",
    locale: "es-ES",
    timezoneId: "Europe/Madrid",
    viewport: { width: 375, height: 812 },
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    screenshot: "only-on-failure",
    // Watched by Playwright, a service worker that is being replaced can freeze
    // the page that is loading. It does not happen in Chrome on its own.
    serviceWorkers: "block",
  },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm run dev",
        url: "http://localhost:3000/api/health",
        reuseExistingServer: true,
      },
});
