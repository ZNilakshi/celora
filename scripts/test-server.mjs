// The production build with a throwaway database, for browser tests.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { startTestDb } from "./local-db.mjs";

const TEST_DB_PORT = 27028;
const database = await startTestDb(TEST_DB_PORT);
const next = spawn("npx", ["next", "start", "-p", process.env.PORT ?? "3100"], {
  stdio: "inherit",
  env: { ...process.env, MONGODB_URI: `mongodb://127.0.0.1:${TEST_DB_PORT}/wedvibe`, SESSION_SECRET: randomBytes(32).toString("hex"), RESEND_API_KEY: "", APP_URL: "" },
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => next.kill("SIGTERM"));
next.on("exit", async () => {
  await database.stop();
  process.exit(0);
});
