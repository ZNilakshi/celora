import { defineConfig } from "@playwright/test";

// Uses the installed Google Chrome. Set BASE_URL to test a server that is already running.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 4,
  timeout: 40_000,
  expect: { timeout: 15_000 }, // four visitors at once make a busy computer slow
  reporter: "list",
  use: { baseURL: process.env.BASE_URL ?? "http://localhost:3100", channel: "chrome", viewport: { width: 360, height: 740 }, hasTouch: true,
    // Each worker is its own visitor, so the tests together do not reach the sign-up limit of one connection.
    extraHTTPHeaders: { "x-forwarded-for": `10.0.0.${Number(process.env.TEST_PARALLEL_INDEX ?? 0) + 1}` } },
  webServer: process.env.BASE_URL ? undefined : { command: "NEXT_PUBLIC_INVITE_DOMAIN=localhost npm run build && node scripts/test-server.mjs", url: "http://localhost:3100/invite/warming-up", timeout: 180_000 },
});
