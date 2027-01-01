import "server-only";
import type { Types } from "mongoose";
import type { z } from "zod";
import { privateUrl, splitLink, toLinkName } from "@/lib/address";
import { cleanList, coupleNames, startsAt } from "@/lib/draft";
import { EVENT_KINDS, isCoupleEvent } from "@/lib/event-types";
import { answerOf, ANSWER_LABELS, MAX_GUESTS, mealText, sameName, SIDE_LABELS, type GuestView } from "@/lib/guests";
import { AppError, notFoundError } from "@/server/errors";
import { Event, Guest, Table, type EventDoc, type GuestDoc, type UserDoc } from "@/server/models";
import { randomSuffix } from "@/server/random";
import { idSchema, type addGuestsSchema, type guestActionSchema, type guestMessageSchema, type guestSchema, type replySchema } from "@/server/schemas";
import { accessEvent, packageEvents } from "@/server/services/access";

const makeToken = (name: string) => `${toLinkName(name) || "guest"}-${randomSuffix(12)}`;

/** What guests can choose: the live invitation, or the draft before that. */
const mealsOf = (event: EventDoc) => cleanList((event.published ?? event.draft).meals);

/** Plain data for the host's pages, with only the events of this package. */
function guestView(guest: GuestDoc, events: EventDoc[]): GuestView {
  const invites = guest.invites.filter((invite) => events.some((event) => event._id.equals(invite.eventId)));
  const live = events.some((event) => event.status === "published" && invites.some((invite) => event._id.equals(invite.eventId)));
  return {
    id: guest.id, name: guest.name, phone: guest.phone, seats: guest.seats, side: guest.side, category: guest.category, note: guest.note,
    sent: guest.sent, revoked: guest.revoked, path: live && !guest.revoked ? `/i/${guest.token}` : undefined,
    invites: invites.map((invite) => ({
      eventId: invite.eventId.toString(), answer: invite.answer, attending: invite.attending, attendees: [...invite.attendees], meals: [...(invite.meals ?? [])], mealOptions: mealsOf(events.find((event) => event._id.equals(invite.eventId))!), message: invite.message,
      repliedAt: invite.repliedAt?.toISOString(), repliedBy: invite.repliedBy, tableId: invite.tableId?.toString(), chairs: invite.chairs && [...invite.chairs],
    })),
  };
}

/** Guests of the whole package, or only those invited to one event. */
export async function listGuests(user: UserDoc, eventId: string, onlyThisEvent = false) {
  const event = await accessEvent(user, eventId);
  const events = await packageEvents(event);
  const ids = onlyThisEvent ? [event._id] : events.map((e) => e._id);
  const guests = await Guest.find({ "invites.eventId": { $in: ids } }).collation({ locale: "en" }).sort({ name: 1 });
  return guests.map((guest) => guestView(guest, events));
}

function checkInvited(eventIds: string[], events: EventDoc[]) {
  if (!eventIds.every((id) => events.some((event) => event.id === id))) throw notFoundError();
}

/** Adds what it can. Possible duplicates come back by name, so the host decides. */
export async function addGuests(user: UserDoc, eventId: string, { guests, allowDuplicates }: z.output<typeof addGuestsSchema>) {
  const event = await accessEvent(user, eventId);
  const events = await packageEvents(event);
  guests.forEach((guest) => checkInvited(guest.eventIds, events));
  const present = await Guest.find({ "invites.eventId": { $in: events.map((e) => e._id) } }).select("name phone");
  if (present.length + guests.length > MAX_GUESTS) throw new AppError(400, `You can have up to ${MAX_GUESTS.toLocaleString("en-US")} guests.`);

  const names = new Set(present.map((guest) => sameName(guest.name)));
  const phones = new Set(present.map((guest) => guest.phone).filter(Boolean));
  const duplicates: number[] = [];
  const fresh = guests.filter((guest, index) => {
    const repeated = names.has(sameName(guest.name)) || (guest.phone && phones.has(guest.phone));
    names.add(sameName(guest.name));
    if (guest.phone) phones.add(guest.phone);
    if (repeated && !allowDuplicates) duplicates.push(index);
    return !repeated || allowDuplicates;
  });
  await Guest.insertMany(fresh.map(({ eventIds, ...guest }) => ({
    ...guest, ownerId: event.ownerId, token: makeToken(guest.name), invites: [...new Set(eventIds)].map((id) => ({ eventId: id, attending: 0 })),
  })));
  return { added: fresh.length, duplicates };
}

async function findGuest(user: UserDoc, eventId: string, guestId: string) {
  const event = await accessEvent(user, eventId);
  const events = await packageEvents(event);
  const guest = idSchema.safeParse(guestId).success ? await Guest.findOne({ _id: guestId, "invites.eventId": { $in: events.map((e) => e._id) } }) : null;
  if (!guest) throw notFoundError();
  return { guest, events };
}

export async function editGuest(user: UserDoc, eventId: string, guestId: string, { eventIds, ...details }: z.output<typeof guestSchema>) {
  const { guest, events } = await findGuest(user, eventId, guestId);
  checkInvited(eventIds, events);
  const coming = Math.max(0, ...guest.invites.map((invite) => invite.attending));
  if (coming > details.seats) throw new AppError(400, `This guest said ${coming} are coming. Change the reply first, or keep at least ${coming} seats.`);
  const here = (id: Types.ObjectId) => events.some((event) => event._id.equals(id));
  const kept = guest.invites.filter((invite) => !here(invite.eventId) || eventIds.includes(invite.eventId.toString()));
  const added = [...new Set(eventIds)].filter((id) => !kept.some((invite) => invite.eventId.toString() === id));
  guest.set({ ...details, invites: [...kept, ...added.map((id) => ({ eventId: id, attending: 0, attendees: [], message: "" }))] });
  await guest.save();
}

export async function removeGuest(user: UserDoc, eventId: string, guestId: string) {
  const { guest, events } = await findGuest(user, eventId, guestId);
  const elsewhere = guest.invites.filter((invite) => !events.some((event) => event._id.equals(invite.eventId)));
  if (elsewhere.length) await Guest.updateOne({ _id: guest._id }, { $set: { invites: elsewhere } });
  else await guest.deleteOne();
}

type Reply = z.output<typeof replySchema>;
async function saveReply(guest: GuestDoc, eventId: string, reply: Reply, by: "guest" | "host") {
  const invite = guest.invites.find((item) => item.eventId.toString() === eventId);
  if (!invite) throw notFoundError();
  const attending = reply.answer === "decline" ? 0 : reply.attending;
  if (reply.answer !== "decline" && attending < 1) throw new AppError(400, "Enter how many are coming.");
  const event = reply.meals && await Event.findById(invite.eventId);
  const options = event ? mealsOf(event) : [];
  // A meal the host took away meanwhile counts as not chosen. A form that does not ask changes nothing.
  const meals = (reply.meals?.map((meal) => (options.includes(meal) ? meal : "")) ?? [...(invite.meals ?? [])]).slice(0, attending);
  if (attending > guest.seats) throw new AppError(400, `This invitation has ${guest.seats} ${guest.seats === 1 ? "seat" : "seats"}.`);
  await Guest.updateOne({ _id: guest._id, "invites.eventId": invite.eventId }, {
    $set: {
      "invites.$.answer": reply.answer, "invites.$.attending": attending, "invites.$.attendees": reply.answer === "decline" ? [] : reply.attendees.slice(0, attending), "invites.$.meals": meals,
      "invites.$.message": reply.message, "invites.$.repliedAt": new Date(), "invites.$.repliedBy": by,
    },
    // Someone who is not coming gives their seat back.
    ...(reply.answer === "decline" && { $unset: { "invites.$.tableId": 1, "invites.$.chairs": 1 } }),
  });
}

export async function guestAction(user: UserDoc, eventId: string, guestId: string, input: z.output<typeof guestActionSchema>) {
  const { guest, events } = await findGuest(user, eventId, guestId);
  if (input.action === "reply") {
    const { eventId: repliedTo, ...reply } = input.reply;
    checkInvited([repliedTo], events);
    return saveReply(guest, repliedTo, reply, "host");
  }
  if (input.action === "clearReply") {
    checkInvited([input.eventId], events);
    await Guest.updateOne({ _id: guest._id, "invites.eventId": input.eventId }, { $set: { "invites.$.attending": 0, "invites.$.attendees": [], "invites.$.meals": [], "invites.$.message": "" }, $unset: { "invites.$.answer": 1, "invites.$.repliedAt": 1, "invites.$.repliedBy": 1 } });
    return;
  }
  if (input.action === "renameLink") {
    const token = `${input.name}-${splitLink(guest.token)[1]}`;
    if (token === guest.token) return;
    // Links that were already sent keep working.
    const oldTokens = [...new Set([...(guest.oldTokens ?? []), guest.token])].filter((old) => old !== token);
    if (oldTokens.length > 10) throw new AppError(400, "You have changed this link many times. Make a new link instead.");
    await Guest.updateOne({ _id: guest._id }, { $set: { token, oldTokens } });
    return;
  }
  const change = input.action === "sent" ? { sent: input.sent } : input.action === "revoke" ? { revoked: true } : { revoked: false, sent: false, token: makeToken(guest.name) };
  // A new link ends every earlier one.
  await Guest.updateOne({ _id: guest._id }, { $set: change, ...(input.action === "newLink" && { $unset: { oldTokens: 1 } }) });
}

export async function guestMessage(event: EventDoc) {
  const [main] = await packageEvents(event);
  return { message: main.guestMessage ?? EVENT_KINDS[main.draft.eventType].guestMessage, couple: coupleNames(main.draft), address: main.slug };
}

export async function saveGuestMessage(user: UserDoc, eventId: string, { message }: z.output<typeof guestMessageSchema>) {
  const [main] = await packageEvents(await accessEvent(user, eventId));
  await Event.updateOne({ _id: main._id }, { $set: { guestMessage: message } });
}

/** Rows for the guest list file. Links are included only when they work. */
export async function guestRows(user: UserDoc, eventId: string, origin: string) {
  const event = await accessEvent(user, eventId);
  const [guests, tables, [main]] = await Promise.all([listGuests(user, eventId, true), Table.find({ eventId: event._id }), packageEvents(event)]);
  const sides = isCoupleEvent(event.draft.eventType);
  return [
    ["Name", "Phone", "Seats", ...(sides ? ["Side"] : []), "Category", "Reply", "Coming", "Names", "Meals", "Message", "Table", "Invitation sent", "Private link", "Note"],
    ...guests.map((guest) => {
      const invite = guest.invites.find((item) => item.eventId === event.id)!;
      return [
        guest.name, guest.phone, guest.seats, ...(sides ? [SIDE_LABELS[guest.side]] : []), guest.category, ANSWER_LABELS[answerOf(invite)], invite.attending, invite.attendees.join(", "), mealText(invite.meals), invite.message,
        tables.find((table) => table.id === invite.tableId)?.name ?? "", guest.sent ? "Yes" : "No", guest.path ? privateUrl(origin, main.slug, guest.path) : "", guest.note,
      ];
    }),
  ];
}

/** Everything a guest may see through their private link. Null for links that do not work. */
export async function openGuestLink(token: string) {
  if (!/^[a-z0-9-]{12,60}$/.test(token)) return null;
  const guest = await Guest.findOne({ $or: [{ token }, { oldTokens: token }], revoked: false });
  if (!guest) return null;
  const events = await Event.find({ _id: { $in: guest.invites.map((invite) => invite.eventId) }, status: "published" });
  if (events.length === 0) return null;
  events.sort((a, b) => startsAt(a.published!).localeCompare(startsAt(b.published!)));
  return { guest, events };
}

export async function replyFromLink(token: string, eventId: string, reply: Reply) {
  const opened = await openGuestLink(token);
  const event = opened?.events.find((item) => item.id === eventId);
  if (!opened || !event) throw notFoundError();
  if (Date.parse(startsAt(event.published!)) < Date.now()) throw new AppError(403, "The event has started, so replies are closed.");
  await saveReply(opened.guest, eventId, reply, "guest");
}
