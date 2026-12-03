// Tests open index.html straight from disk (file://). The page needs no server, and any
// request that is not file:, data: or blob: is a privacy failure the tests look for.
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "tests",
  timeout: 30_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 900 } },
  projects: [{ name: "chromium" }],
});
