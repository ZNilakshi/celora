// Starts the website for development. Anything missing from .env.local gets a
// local stand-in: a database in .data/db and a session secret in .data.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { LOCAL_DB_URI, startLocalDb } from "./local-db.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
await mkdir(".data", { recursive: true });

if (!process.env.SESSION_SECRET) {
  const file = ".data/session-secret";
  if (!existsSync(file)) await writeFile(file, randomBytes(32).toString("hex"), { mode: 0o600 });
  process.env.SESSION_SECRET = await readFile(file, "utf8");
}
let database;
if (!process.env.MONGODB_URI) {
  console.log("No MONGODB_URI, so using a database on this computer (.data/db)");
  database = await startLocalDb();
  process.env.MONGODB_URI = LOCAL_DB_URI;
}

const next = spawn("npx", ["next", "dev", ...process.argv.slice(2)], { stdio: "inherit" });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => next.kill(signal));
next.on("exit", async (code) => {
  await database?.stop({ doCleanup: false });
  process.exit(code ?? 0);
});
