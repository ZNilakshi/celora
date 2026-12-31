import "server-only";
import { coupleNames, eventLabel } from "@/lib/draft";
import { notFoundError } from "@/server/errors";
import { Event, Member, type EventDoc, type UserDoc } from "@/server/models";
import { idSchema } from "@/server/schemas";

/**
 * Guests and planning only: the owner, or a member the owner invited.
 * Editing the invitation, paying and publishing use ownEvent, which members never pass.
 */
export async function accessEvent(user: UserDoc, id: string): Promise<EventDoc> {
  const event = idSchema.safeParse(id).success ? await Event.findById(id) : null;
  if (!event) throw notFoundError();
  if (!event.ownerId.equals(user._id) && !(await Member.exists({ ownerId: event.ownerId, userId: user._id }))) throw notFoundError();
  return event;
}

const packageId = (event: EventDoc) => event.coveredBy ?? event._id;

/** The wedding and the homecoming that belong together, main invitation first. */
export async function packageEvents(event: EventDoc) {
  const id = packageId(event);
  const events = await Event.find({ ownerId: event.ownerId, $or: [{ _id: id }, { coveredBy: id }] });
  return events.sort((a, b) => Number(Boolean(a.coveredBy)) - Number(Boolean(b.coveredBy)));
}

/** Everything the user can plan, and the event they are looking at. Null when there is nothing yet. */
export async function workspace(user: UserDoc, wanted?: unknown) {
  const memberships = await Member.find({ userId: user._id });
  const events = await Event.find({ ownerId: { $in: [user._id, ...memberships.map((m) => m.ownerId)] } }).sort({ createdAt: 1 });
  if (events.length === 0) return null;
  const event = typeof wanted === "string" ? events.find((e) => e.id === wanted) : (events.find((e) => e.status === "published" && !e.coveredBy) ?? events[0]);
  if (!event) throw notFoundError();
  const together = events.filter((e) => packageId(e).equals(packageId(event))).sort((a, b) => Number(Boolean(a.coveredBy)) - Number(Boolean(b.coveredBy)));
  const oneCouple = together.length === events.length;
  return {
    event,
    main: together[0],
    isOwner: event.ownerId.equals(user._id),
    events: together.map((e) => ({ id: e.id as string, type: e.draft.eventType, label: eventLabel(e.draft), live: e.status === "published" })),
    choices: events.map((e) => ({ id: e.id as string, type: e.draft.eventType, label: oneCouple ? eventLabel(e.draft) : `${coupleNames(e.draft)}, ${eventLabel(e.draft).toLowerCase()}` })),
  };
}
export type Workspace = NonNullable<Awaited<ReturnType<typeof workspace>>>;

/** Events other people shared with this user. */
export async function sharedEvents(user: UserDoc) {
  const memberships = await Member.find({ userId: user._id });
  if (memberships.length === 0) return [];
  return Event.find({ ownerId: { $in: memberships.map((m) => m.ownerId) } }).sort({ createdAt: 1 });
}
