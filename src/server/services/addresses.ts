import "server-only";
import { addressIdeas, addressProblem } from "@/lib/address";
import { AppError } from "@/server/errors";
import { Event, type EventDoc, type UserDoc } from "@/server/models";
import { ownEvent } from "@/server/services/events";

const MAX_CHANGES = 10;
const TAKEN = "This name is not available. Someone is already using it.";

/** Old addresses count too, because they still open the invitation they belonged to. */
const usedByOthers = async (event: EventDoc, addresses: string[]) => {
  const others = await Event.find({ _id: { $ne: event._id }, $or: [{ slug: { $in: addresses } }, { addresses: { $in: addresses } }] }).select("slug addresses");
  return new Set(others.flatMap((other) => [other.slug, ...(other.addresses ?? [])]));
};

/** Only paid invitations hold a name, so nobody can reserve many names for free. */
async function paidEvent(user: UserDoc, id: string) {
  const event = await ownEvent(user, id);
  if (event.status !== "paid" && event.status !== "published") throw new AppError(403, "You can choose your link after your payment is approved.");
  return event;
}

export async function checkAddress(user: UserDoc, id: string, address: string) {
  const event = await paidEvent(user, id);
  const problem = addressProblem(address);
  const ideas = addressIdeas(event.draft);
  const used = await usedByOthers(event, [address, ...ideas]);
  const reason = problem ?? (used.has(address) ? TAKEN : null);
  return { available: !reason, reason, ideas: reason ? ideas.filter((idea) => idea !== address && !used.has(idea)).slice(0, 3) : [] };
}

export async function changeAddress(user: UserDoc, id: string, address: string) {
  const event = await paidEvent(user, id);
  if (address === event.slug) return;
  const { reason } = await checkAddress(user, id, address);
  if (reason) throw new AppError(409, reason);
  const earlier = event.addresses ?? [];
  if (!earlier.includes(address) && earlier.length >= MAX_CHANGES) throw new AppError(400, "You have changed this link many times. Please choose one you used before.");
  try {
    await Event.updateOne({ _id: event._id }, { $set: { slug: address }, $addToSet: { addresses: { $each: [address, ...(event.slug ? [event.slug] : [])] } } });
  } catch (error) {
    // Two people chose it at the same moment. The database lets only one have it.
    if ((error as { code?: number }).code === 11000) throw new AppError(409, TAKEN);
    throw error;
  }
}
