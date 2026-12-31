import { startTestDb } from "../../scripts/local-db.mjs";

/** A throwaway database for the tests. */
export default async function setup() {
  const server = await startTestDb();
  process.env.MONGODB_URI = server.getUri("wedvibe-unit");
  return async () => {
    await server.stop();
  };
}
