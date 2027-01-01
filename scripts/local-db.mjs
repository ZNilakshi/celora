// A real MongoDB for this computer only, used when MONGODB_URI is not set and by the tests.
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";

export const LOCAL_DB_PORT = 27027;
export const LOCAL_DB_URI = `mongodb://127.0.0.1:${LOCAL_DB_PORT}/wedvibe`; // the first name of the website: the data on this computer is saved under it

// Uses the copy in .data/mongodb when there is one. Otherwise it is downloaded the first time.
const installed = path.resolve(".data/mongodb/bin/mongod");
if (existsSync(installed)) {
  process.env.MONGOMS_SYSTEM_BINARY ??= installed;
  process.env.MONGOMS_SYSTEM_BINARY_VERSION_CHECK ??= "false";
}

/** Keeps its data in .data/db, so it is still there after a restart. */
export async function startLocalDb() {
  const dbPath = path.resolve(".data/db");
  await mkdir(dbPath, { recursive: true });
  return MongoMemoryServer.create({ instance: { port: LOCAL_DB_PORT, dbPath, storageEngine: "wiredTiger", dbName: "wedvibe" } });
}

/** Empty, and deleted when it stops. */
export function startTestDb(port) {
  return MongoMemoryServer.create({ instance: { port, dbName: "celora" } });
}
