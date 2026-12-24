const { defineConfig } = require("@playwright/test");

/**
 * UniSpace end-to-end suite.
 *
 * The project is a zero-build static site, so the tests need nothing more than
 * Node and Playwright's Chromium: `npm run test:e2e`.
 * `webServer` starts the bundled zero-dependency static server on port 8123.
 */
module.exports = defineConfig({
  testDir: "./tests",
  timeout: 30000,
  expect: { timeout: 7000 },
  fullyParallel: true,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:8123",
    headless: true,
    viewport: { width: 1440, height: 900 },
    launchOptions: {
      // A made-up hostname proves nothing depends on the host the site runs on.
      args: ["--host-resolver-rules=MAP unispace.test 127.0.0.1"]
    }
  },
  webServer: {
    command: "node scripts/serve.mjs 8123",
    port: 8123,
    reuseExistingServer: !process.env.CI,
    timeout: 20000
  }
});
