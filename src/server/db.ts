import "server-only";
import mongoose from "mongoose";
import { MODELS } from "@/server/models";

const store = globalThis as typeof globalThis & { wedvibeDb?: Promise<void> };

/** Connects once and waits for the unique indexes the rules depend on. */
export function connectDb() {
  store.wedvibeDb ??= (async () => {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is not set. Run `npm run dev`, or add it to .env.local.");
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    await Promise.all(MODELS.map((model) => model.init()));
  })().catch((error) => {
    store.wedvibeDb = undefined; // let the next request try again
    throw error;
  });
  return store.wedvibeDb;
}
