import "server-only";
import { AppError } from "@/server/errors";
import { RateLimit } from "@/server/models";

/** Counts tries in fixed windows, shared by every server through the database. */
export async function rateLimit(name: string, who: string, max: number, minutes: number) {
  const window = minutes * 60_000;
  const slot = Math.floor(Date.now() / window);
  const key = `${name}:${who}:${slot}`;
  const update = () => RateLimit.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((slot + 1) * window) } },
    { upsert: true, returnDocument: "after" },
  );
  // Two first tries at the same moment can both insert; the second one then updates.
  const entry = await update().catch(update);
  if (entry.count > max) throw new AppError(429, "Too many tries. Please wait a few minutes and try again.");
}
