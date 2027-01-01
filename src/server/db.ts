import "server-only";
import mongoose from "mongoose";
import { MODELS } from "@/server/models";

const store = globalThis as typeof globalThis & { celoraDb?: Promise<void> };

/** Connects once and waits for the unique indexes the rules depend on. */
export function connectDb() {
  store.celoraDb ??= (async () => {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is not set. Run `npm run dev`, or add it to .env.local.");
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    await Promise.all(MODELS.map((model) => model.init()));
  })().catch((error) => {
    store.celoraDb = undefined; // let the next request try again
    throw error;
  });
  return store.celoraDb;
}
