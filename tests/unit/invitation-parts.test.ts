import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { wideFiles } from "@/components/invitation/more";
import { calendarEvent, calendarFile, googleCalendarUrl } from "@/lib/calendar";
import { createDraft, draftToInvitation } from "@/lib/draft";
import { mealText } from "@/lib/guests";
import { MELODY } from "@/lib/invitation-files";
import { connectDb } from "@/server/db";
import { Event, InvitationFile, type EventDoc, type UserDoc } from "@/server/models";
import { addGuestsSchema, draftSchema, guestActionSchema, guestReplySchema } from "@/server/schemas";
import { signUp } from "@/server/services/accounts";
import { createEvent, deleteEvent, publishPackage, saveDraft } from "@/server/services/events";
import { addGuests, guestAction, guestRows, listGuests, replyFromLink } from "@/server/services/guests";
import { addInvitationFile, readableInvitationFile } from "@/server/services/invitation-files";

const draft = createDraft({ templateId: "wedding/araliya", eventType: "wedding", names: ["Ama", "Ravi"], date: "2028-03-10", time: "10:15", venueName: "Lake Hall", venueAddress: "Kandy" });
const status = (promise: Promise<unknown>) => promise.then(() => "ok", (error) => error.status ?? error);
const stream = (...parts: (number[] | string)[]) => new Response(new Uint8Array(Buffer.concat([...parts.map((part) => Buffer.from(part as string, "latin1")), Buffer.alloc(5000, 7)]))).body;
const photo = () => stream([0xff, 0xd8, 0xff, 0xe0]);
const song = () => stream("ID3");
let ama: UserDoc, other: UserDoc, wedding: EventDoc;

beforeAll(async () => {
  await connectDb();
  [ama, other] = await Promise.all(["ama", "other"].map((name) => signUp({ name, email: `${name}-parts-${Date.now()}@example.com`, phone: "94770000000", password: "correct horse" })));
});
afterAll(() => mongoose.disconnect());
beforeEach(async () => { wedding = await createEvent(ama, draft); });
const goLive = async () => {
  await Event.updateOne({ _id: wedding._id }, { $set: { status: "paid", planId: "wedding-essential", paidAmount: 5000 } });
  await publishPackage(ama, wedding.id);
};

test("the host's files stay private until the live invitation shows them, and only fit their own invitation", async () => {
  expect(await status(addInvitationFile(other, wedding.id, "picture", photo()))).toBe(404);
  expect(await status(addInvitationFile(ama, wedding.id, "picture", stream("<svg onload=alert(1)>")))).toBe(400);
  expect(await status(addInvitationFile(ama, wedding.id, "music", photo()))).toBe(400);
  const cover = await addInvitationFile(ama, wedding.id, "picture", photo());
  const music = await addInvitationFile(ama, wedding.id, "music", song());
  expect([cover.kind, music.kind]).toEqual(["image", "audio"]);
  const reads = (id: string) => Promise.all([null, other, ama].map((user) => status(readableInvitationFile(user, id))));
  expect(await reads(cover.id)).toEqual([404, 404, "ok"]);
  const next = draftSchema.parse({ ...draft, cover: cover.id, gallery: [{ id: cover.id, kind: "image" }], music: music.id });
  const foreign = await createEvent(other, draft);
  expect(await status(saveDraft(other, foreign.id, next))).toBe(400);
  await saveDraft(ama, wedding.id, next);
  await goLive();
  expect(await reads(cover.id)).toEqual(["ok", "ok", "ok"]);
  const unused = await addInvitationFile(ama, wedding.id, "picture", photo());
  expect(await reads(unused.id)).toEqual([404, 404, "ok"]);

  // Files that nothing shows go away later, and the ones in use stay.
  await InvitationFile.collection.updateMany({}, { $set: { createdAt: new Date(0) } });
  await addInvitationFile(ama, wedding.id, "picture", photo());
  expect(await InvitationFile.countDocuments({ eventId: wedding._id })).toBe(3);
  expect(await InvitationFile.exists({ _id: unused.id })).toBeNull();
});

test("deleting an invitation removes its files", async () => {
  const { id } = await addInvitationFile(ama, wedding.id, "picture", photo());
  const { fileId } = (await InvitationFile.findById(id))!;
  await deleteEvent(ama, wedding.id);
  expect(await InvitationFile.countDocuments({ eventId: wedding._id })).toBe(0);
  expect(await mongoose.connection.db!.collection("media.files").countDocuments({ _id: fileId })).toBe(0);
});

test("guests choose meals, and the host sees how many of each", async () => {
  await saveDraft(ama, wedding.id, { ...draft, meals: ["Chicken", " Fish ", ""] });
  await addGuests(ama, wedding.id, addGuestsSchema.parse({ guests: [{ name: "Nimal", seats: 3, side: "both", category: "Friends", eventIds: [wedding.id] }] }));
  await goLive();
  const guest = async () => (await listGuests(ama, wedding.id))[0];
  const link = (await guest()).path!.replace("/i/", "");
  const reply = (more: object) => guestReplySchema.parse({ eventId: wedding.id, answer: "accept", attending: 2, ...more });
  await replyFromLink(link, wedding.id, reply({ meals: ["Fish", "Stones", "Chicken"] }));
  expect((await guest()).invites[0]).toMatchObject({ meals: ["Fish", ""], mealOptions: ["Chicken", "Fish"] });
  const rows = await guestRows(ama, wedding.id, "");
  expect(rows[1][rows[0].indexOf("Meals")]).toBe("1 Fish");
  await replyFromLink(link, wedding.id, reply({ attending: 1 })); // a form that does not ask keeps them
  expect((await guest()).invites[0].meals).toEqual(["Fish"]);
  await guestAction(ama, wedding.id, (await guest()).id, guestActionSchema.parse({ action: "reply", reply: { eventId: wedding.id, answer: "decline", attending: 0 } }));
  expect((await guest()).invites[0].meals).toEqual([]);
  expect(mealText(["Fish", "", "Fish", "Chicken"])).toBe("2 Fish, 1 Chicken");
});

test("empty parts stay out, and older invitations still open", () => {
  const old = draftToInvitation({ ...draft, thanks: undefined });
  expect([old.cover, old.gallery, old.story, old.music, old.contacts, old.thanks].every((part) => part === undefined)).toBe(true);
  const full = draftToInvitation({ ...draft, story: "  ", music: MELODY, contacts: [{ name: "Sahan", phone: "077 123 4567" }, { name: "No number", phone: "" }] });
  expect(full.story).toBeUndefined();
  expect(full.music?.src).toBe("/samples/music.m4a");
  expect(full.contacts).toEqual([{ name: "Sahan", phone: "077 123 4567" }]);
  expect(draftSchema.safeParse({ ...draft, dressColours: ["red;background:url(x)"] }).success).toBe(false);
  expect(draftSchema.safeParse({ ...draft, cover: "../secret" }).success).toBe(false);
});

test("the calendar gets the right time in Sri Lanka, and text cannot break the file", () => {
  const event = calendarEvent({ ...draftToInvitation({ ...draft, venueName: "Lake, Hall; A\nBEGIN:VALARM", programme: [{ time: "10:15", title: "Start" }, { time: "18:00", title: "Cake" }] }) }, "Ama & Ravi: Wedding");
  expect([event.start, event.end]).toEqual(["20280310T044500Z", "20280310T133000Z"]);
  expect(googleCalendarUrl(event)).toContain("dates=20280310T044500Z%2F20280310T133000Z");
  const file = calendarFile(event);
  expect(file).toContain("LOCATION:Lake\\, Hall\\; A BEGIN:VALARM\\, Kandy\r\n");
  expect(file.split("\r\n").every((line) => Buffer.byteLength(line) <= 75)).toBe(true);
});

test("photos in the gallery leave no holes", () => {
  const kinds = (text: string) => wideFiles([...text].map((letter) => ({ kind: letter === "v" ? "video" as const : "image" as const })));
  expect(kinds("iii")).toEqual([true, false, false]);
  expect(kinds("ii")).toEqual([true, true]);
  expect(kinds("iiivi")).toEqual([true, false, false, true, true]);
});
