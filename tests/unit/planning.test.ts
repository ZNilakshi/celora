import { unzipSync } from "fflate";
import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { createDraft } from "@/lib/draft";
import type { GuestView } from "@/lib/guests";
import { hallPlan, HALL_KEYS } from "@/lib/halls";
import { chairPlan, floorBoxes, freeSpot, tableBox, undoTo } from "@/lib/seating";
import { drinksEstimate } from "@/lib/planner";
import { connectDb } from "@/server/db";
import { Cost, Event, Guest, Media, Member, Table, Task, type EventDoc, type UserDoc } from "@/server/models";
import { addGuestsSchema, addTablesSchema, designRequestSchema, guestActionSchema, guestSchema, plannerSchemas, plannerSettingsSchema } from "@/server/schemas";
import { workspace } from "@/server/services/access";
import { signUp } from "@/server/services/accounts";
import { addSecond, createEvent, deleteEvent, ownEvent, publishPackage, saveDraft } from "@/server/services/events";
import { listMedia, mediaForGuest, openMedia, readableMedia, removeMedia, setMediaStatus, uploadMedia, zipMedia } from "@/server/services/gallery";
import { addGuests, editGuest, guestAction, guestRows, listGuests, openGuestLink, removeGuest, replyFromLink, saveGuestMessage } from "@/server/services/guests";
import { helpingWith, inviteMember, joinAsMember, listMembers, removeMember } from "@/server/services/members";
import { eventOrders, submitPayment } from "@/server/services/orders";
import { addPlannerItem, editPlannerItem, listCosts, listTasks, removePlannerItem, savePlannerSettings } from "@/server/services/planner";
import { addArea, addTables, arrangeHall, editArea, editTable, listAreas, listTables, removeArea, removeTable, seatEveryone, seatGuest, seatGuests, seatingRows, undoSeating } from "@/server/services/seating";
import { adminSupport, sendDesignRequest, sendSupport } from "@/server/services/support";

const draft = createDraft({ templateId: "wedding/araliya", eventType: "wedding", names: ["Ama", "Ravi"], date: "2028-03-10", time: "10:15", venueName: "Lake Hall", venueAddress: "Kandy" });
const HOMECOMING = { date: "2028-03-12", time: "18:00", venueName: "Family Home", venueAddress: "Galle" };
let ama: UserDoc, other: UserDoc, sister: UserDoc;
let wedding: EventDoc, homecoming: EventDoc;
const status = (promise: Promise<unknown>) => promise.then(() => "ok", (error) => error.status ?? error);
const person = (name: string, more: object = {}) => ({ name, seats: 2, side: "bride" as const, category: "Friends" as const, eventIds: [wedding.id as string], ...more });
const add = (...guests: object[]) => addGuests(ama, wedding.id, addGuestsSchema.parse({ guests }));
const tables = (count: number, seats: number, more: object = {}) => addTablesSchema.parse({ count, seats, ...more });
const named = async (name: string): Promise<GuestView> => (await listGuests(ama, wedding.id)).find((guest) => guest.name === name)!;
const token = async (name: string) => (await named(name)).path!.replace("/i/", "");
const yes = (attending: number, attendees: string[] = []) => ({ answer: "accept" as const, attending, attendees, message: "" });
const stream = (data: Buffer) => new Response(new Uint8Array(data)).body;
const photo = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(400_000, 7)]);
const invited = (guest: GuestView, event = wedding) => guest.invites.find((invite) => invite.eventId === event.id)!;

beforeAll(async () => {
  await connectDb();
  await mongoose.models.User.deleteMany({ email: /planning/ });
  [ama, other, sister] = await Promise.all(["ama", "other", "sister"].map((name) => signUp({ name, email: `${name}-planning@example.com`, phone: "94770000000", password: "correct horse" })));
});
afterAll(() => mongoose.disconnect());
beforeEach(async () => {
  await Promise.all(Object.values(mongoose.models).filter((model) => model.modelName !== "User").map((model) => model.deleteMany({})));
  wedding = await createEvent(ama, draft);
  await addSecond(ama, wedding.id, HOMECOMING);
  homecoming = (await Event.findOne({ coveredBy: wedding._id }))!;
});
async function goLive(guestGallery = false) {
  await Event.updateMany({ ownerId: ama._id }, { $set: { status: "paid" } });
  await Event.updateOne({ _id: wedding._id }, { $set: { planId: "wedding-complete", paidAmount: 10000, guestGallery } });
  await publishPackage(ama, wedding.id);
}

test("strangers reach nothing; a member reaches guests and planning but not money or the invitation", async () => {
  await add(person("Nimal"));
  const guest = await named("Nimal");
  await savePlannerSettings(ama, wedding.id, { readyTasks: true });
  const tries = (user: UserDoc) => Promise.all([
    status(listGuests(user, wedding.id)), status(addGuests(user, wedding.id, addGuestsSchema.parse({ guests: [person("X", { name: `X ${user.name}` })] }))),
    status(editGuest(user, wedding.id, guest.id, guestSchema.parse(person("Nimal")))), status(guestAction(user, wedding.id, guest.id, { action: "sent", sent: true })),
    status(guestRows(user, wedding.id, "")), status(addTables(user, wedding.id, tables(1, 8))), status(savePlannerSettings(user, wedding.id, { budgetTotal: 5 })),
    status(addPlannerItem(user, wedding.id, "costs", plannerSchemas.costs.parse({ title: "Hall", category: "Other" }))), status(saveGuestMessage(user, wedding.id, { message: "{link}" })), status(listMedia(user, wedding.id)),
  ]);
  const forbidden = (user: UserDoc) => Promise.all([
    status(ownEvent(user, wedding.id)), status(saveDraft(user, wedding.id, draft)), status(publishPackage(user, wedding.id)), status(deleteEvent(user, wedding.id)),
    status(submitPayment(user, wedding.id, { planId: "wedding-complete", guestGallery: false, expectedAmount: 10000, reference: "" }, photo)),
  ]);
  expect(await tries(other)).toEqual(Array(10).fill(404));
  expect(await workspace(other)).toBeNull();
  expect(await status(workspace(ama, "000000000000000000000000"))).toBe(404);

  const { token: invitation } = await inviteMember(ama, "Sister");
  expect(JSON.stringify(await Member.find())).not.toContain(invitation);
  expect(await status(joinAsMember(ama, invitation))).toBe(400);
  await joinAsMember(sister, invitation);
  expect(await status(joinAsMember(other, invitation))).toBe(400); // works once
  expect(await tries(sister)).toEqual(Array(10).fill("ok"));
  expect(await forbidden(sister)).toEqual(Array(5).fill(404));
  expect(await eventOrders(sister, wedding.id)).toEqual([]);
  expect((await workspace(sister))?.isOwner).toBe(false);
  expect(await listMembers(sister)).toEqual([]);

  const [member] = await listMembers(ama);
  expect(await status(removeMember(other, member.id))).toBe(404);
  await removeMember(ama, member.id);
  expect(await helpingWith(sister)).toEqual([]);
  expect(await status(listGuests(sister, wedding.id))).toBe(404);
});

test("duplicates are held back until the host decides, and events must belong to the package", async () => {
  expect(await add(person("Nimal Perera", { phone: "0771234567" }), person("nimal  perera."), person("Kamala"))).toEqual({ added: 2, duplicates: [1] });
  expect(await add(person("Other name", { phone: "+94 77 123 4567" }))).toEqual({ added: 0, duplicates: [0] });
  expect(await addGuests(ama, wedding.id, addGuestsSchema.parse({ guests: [person("Kamala")], allowDuplicates: true }))).toEqual({ added: 1, duplicates: [] });
  const foreign = await createEvent(other, draft);
  expect(await status(add(person("Spy", { eventIds: [foreign.id] })))).toBe(404);
  expect(() => addGuestsSchema.parse({ guests: [person("X", { seats: 0 })] })).toThrow();
});

test("private links open after publishing, show only invited events, and can be switched off", async () => {
  await add(person("Nimal"), person("Kamala", { eventIds: [wedding.id, homecoming.id] }));
  expect((await named("Nimal")).path).toBeUndefined();
  const secret = (await Guest.findOne({ name: "Nimal" }))!.token;
  expect(secret).toMatch(/^nimal-[a-z2-9]{12}$/);
  expect(await openGuestLink(secret)).toBeNull(); // before payment

  await goLive();
  expect((await openGuestLink(secret))!.events.map((e) => e.id)).toEqual([wedding.id]);
  expect((await openGuestLink(await token("Kamala")))!.events.map((e) => e.id)).toEqual([wedding.id, homecoming.id]);
  expect(await status(replyFromLink(secret, homecoming.id, yes(1)))).toBe(404);
  expect(await status(replyFromLink(secret, wedding.id, yes(3)))).toBe(400);
  expect(await status(replyFromLink(secret, wedding.id, yes(0)))).toBe(400);
  await replyFromLink(secret, wedding.id, yes(2, ["Nimal", "Sita", "Extra"]));
  expect(invited(await named("Nimal"))).toMatchObject({ answer: "accept", attending: 2, attendees: ["Nimal", "Sita"], repliedBy: "guest" });

  const guest = await named("Nimal");
  await guestAction(ama, wedding.id, guest.id, { action: "revoke" });
  expect(await openGuestLink(secret)).toBeNull();
  expect(await status(replyFromLink(secret, wedding.id, yes(1)))).toBe(404);
  await guestAction(ama, wedding.id, guest.id, { action: "newLink" });
  expect(await openGuestLink(secret)).toBeNull();
  expect(await openGuestLink(await token("Nimal"))).not.toBeNull();
  await Event.updateOne({ _id: wedding._id }, { $set: { "published.date": "2020-01-01" } });
  expect(await status(replyFromLink(await token("Nimal"), wedding.id, yes(1)))).toBe(403); // it has started
});

test("a guest link can be renamed, keeps its random ending, and a new link ends them all", async () => {
  await add(person("Nimal"));
  await goLive();
  const { id } = await named("Nimal");
  const first = await token("Nimal");
  await guestAction(ama, wedding.id, id, { action: "renameLink", name: "uncle" });
  const second = await token("Nimal");
  expect(second).toBe(first.replace("nimal-", "uncle-"));
  for (const link of [first, second]) expect((await openGuestLink(link))?.guest.id).toBe(id);
  expect(await openGuestLink("uncle-aaaaaaaaaaaa")).toBeNull();
  expect(await status(guestAction(other, wedding.id, id, { action: "renameLink", name: "mine" }))).toBe(404);
  expect(guestActionSchema.parse({ action: "renameLink", name: " Uncle & Aunty! " })).toEqual({ action: "renameLink", name: "uncle-aunty" });
  expect(guestActionSchema.safeParse({ action: "renameLink", name: "නිමල්" }).success).toBe(false);
  await guestAction(ama, wedding.id, id, { action: "newLink" });
  for (const link of [first, second]) expect(await openGuestLink(link)).toBeNull();
});

test("editing keeps replies, and removing from one event keeps the other", async () => {
  await add(person("Nimal", { seats: 4, eventIds: [wedding.id, homecoming.id] }));
  const guest = await named("Nimal");
  await guestAction(ama, wedding.id, guest.id, { action: "reply", reply: { eventId: wedding.id, ...yes(3) } });
  expect(await status(editGuest(ama, wedding.id, guest.id, guestSchema.parse(person("Nimal", { seats: 2 }))))).toBe(400);
  await editGuest(ama, wedding.id, guest.id, guestSchema.parse(person("Nimal P", { seats: 3 })));
  const changed = await named("Nimal P");
  expect(changed.invites).toHaveLength(1);
  expect(invited(changed)).toMatchObject({ answer: "accept", attending: 3, repliedBy: "host" });
  await guestAction(ama, wedding.id, guest.id, { action: "clearReply", eventId: wedding.id });
  expect(invited(await named("Nimal P")).answer).toBeUndefined();
  await removeGuest(ama, wedding.id, guest.id);
  expect(await listGuests(ama, wedding.id)).toEqual([]);
});

test("tables never take more people than they have seats", async () => {
  await add(person("Four", { seats: 4 }), person("Two"), person("Three", { seats: 3 }));
  await addTables(ama, wedding.id, tables(2, 6));
  const [one, two] = await listTables(ama, wedding.id);
  expect([one.name, two.name]).toEqual(["Table 1", "Table 2"]);
  const [four, pair, three] = await Promise.all(["Four", "Two", "Three"].map(named));
  const seat = (guest: GuestView, tableId: string | null) => status(seatGuest(ama, wedding.id, { guestId: guest.id, tableId }));
  expect(await seat(four, one.id)).toBe("ok");
  expect(await seat(three, one.id)).toBe(409);
  expect(await seat(pair, one.id)).toBe("ok");
  expect(await seat(four, one.id)).toBe("ok"); // already there
  expect(await status(editTable(ama, wedding.id, one.id, { seats: 5 }))).toBe(409);
  // Only 1 of 4 comes, so 3 seats are free again.
  await guestAction(ama, wedding.id, four.id, { action: "reply", reply: { eventId: wedding.id, ...yes(1) } });
  expect(await seat(three, one.id)).toBe("ok");
  await guestAction(ama, wedding.id, three.id, { action: "reply", reply: { eventId: wedding.id, answer: "decline", attending: 0, attendees: [], message: "" } });
  expect(invited(await named("Three")).tableId).toBeUndefined();
  expect(await seat(three, two.id)).toBe(400);
  expect(await status(seatGuest(ama, homecoming.id, { guestId: pair.id, tableId: null }))).toBe(404);
  expect((await seatingRows(ama, wedding.id)).slice(1).map((row) => row.slice(0, 3))).toEqual([["Table 1", "Four", 1], ["Table 1", "Two", 2]]);
  await removeTable(ama, wedding.id, one.id);
  expect(invited(await named("Two")).tableId).toBeUndefined();
  await addTables(ama, wedding.id, tables(1, 6));
  expect((await listTables(ama, wedding.id)).map((t) => t.name)).toEqual(["Table 2", "Table 3"]);
});

const chart = async (user = ama) => ({ tables: await listTables(user, wedding.id), areas: await listAreas(user, wedding.id), guests: await seatGuests(user, wedding.id) });
const seatMap = async (table = 0) => { const { tables: all, guests } = await chart(); return chairPlan(all[table].seats, guests.filter((guest) => guest.tableId === all[table].id)).map((sitter) => (sitter ? `${sitter.guest.name}${sitter.person}` : "-")).join(" "); };

test("people have chairs, change places, and stay put when others leave", async () => {
  await add(person("A"), person("B"), person("C", { seats: 1 }));
  await addTables(ama, wedding.id, tables(1, 6));
  const [table] = await listTables(ama, wedding.id);
  const [a, b, c] = await Promise.all(["A", "B", "C"].map(named));
  const seat = (guest: GuestView, more: object = {}) => seatGuest(ama, wedding.id, { guestId: guest.id, tableId: table.id, ...more });
  await seat(a);
  await seat(b, { chair: 6 }); // goes round the table
  expect(await seatMap()).toBe("A0 A1 B1 - - B0");
  // Bs first person is on chair 6. Chairs 1 and 2 are taken, so the second one takes the next free chair.
  await seat(c, { chair: 1 });
  expect((await seatMap()).split(" ").filter((name) => name !== "-").sort()).toEqual(["A0", "A1", "B0", "B1", "C0"]);
  const before = await seatMap();
  await seat(a, { chair: 6, person: 0 });
  expect((await seatMap()).split(" ")[5]).toBe("A0");
  expect((await seatMap()).split(" ")[0]).toBe(before.split(" ")[5]);
  await seat(a, { chair: 1, person: 0 });
  expect(await seatMap()).toBe(before);
  await seatGuest(ama, wedding.id, { guestId: a.id, tableId: null });
  expect(await seatMap()).toBe(before.replace("A0", "-").replace("A1", "-"));
});

test("automatic seating keeps families together and never goes over the limit", async () => {
  await add(...Array.from({ length: 9 }, (_, i) => person(`Bride ${i}`, { seats: 3 })), ...Array.from({ length: 4 }, (_, i) => person(`Groom ${i}`, { seats: 4, side: "groom" })), person("Too many", { seats: 11 }));
  await addTables(ama, wedding.id, tables(6, 10));
  await addTables(ama, wedding.id, tables(1, 20, { shape: "head", name: "Couple" }));
  expect(await seatEveryone(ama, wedding.id)).toEqual({ seated: 13, left: 1 });
  const { tables: all, guests } = await chart();
  for (const table of all) expect(guests.filter((guest) => guest.tableId === table.id).reduce((sum, guest) => sum + guest.people, 0)).toBeLessThanOrEqual(table.shape === "head" ? 0 : 10);
  for (const table of all) expect(new Set(guests.filter((guest) => guest.tableId === table.id).map((guest) => guest.side)).size).toBeLessThanOrEqual(1);
  expect(await seatEveryone(ama, wedding.id)).toEqual({ seated: 0, left: 1 });
});

test("undo puts back tables, areas and seats, but never another host's", async () => {
  await add(person("A"), person("B"));
  await addTables(ama, wedding.id, tables(2, 4, { group: "Family" }));
  await addArea(ama, wedding.id, { name: "Dance floor", w: 14, h: 10 });
  await seatEveryone(ama, wedding.id);
  const before = await chart();
  await removeTable(ama, wedding.id, before.tables[0].id);
  await removeArea(ama, wedding.id, before.areas[0].id);
  await editTable(ama, wedding.id, before.tables[1].id, { x: 40, name: "Moved" });
  await addTables(ama, wedding.id, tables(1, 4));
  expect((await chart()).tables.map((table) => table.name)).toEqual(["Moved", "Table 1"]);
  const undo = undoTo(before, await chart());
  expect(await undoSeating(ama, wedding.id, undo)).toEqual({ left: 0 });
  expect(await chart()).toEqual(before);

  // Limits still hold: A's place was given to B.
  const [a, b] = await Promise.all(["A", "B"].map(named));
  for (const guest of [a, b]) await seatGuest(ama, wedding.id, { guestId: guest.id, tableId: null });
  await editTable(ama, wedding.id, before.tables[0].id, { seats: 2 });
  await seatGuest(ama, wedding.id, { guestId: b.id, tableId: before.tables[0].id });
  expect(await undoSeating(ama, wedding.id, { tables: [], areas: [], removeTables: [], removeAreas: [], guests: [{ id: a.id, tableId: before.tables[0].id, chairs: [1, 2] }] })).toEqual({ left: 1 });

  const theirs = await createEvent(other, draft);
  const now = await chart();
  const steal = { tables: now.tables, areas: now.areas, removeTables: [], removeAreas: [], guests: [] };
  expect(await status(undoSeating(other, theirs.id, steal))).toBe(404);
  await undoSeating(other, theirs.id, { ...steal, tables: [], areas: [], removeTables: now.tables.map((table) => table.id), removeAreas: now.areas.map((area) => area.id) });
  await undoSeating(other, theirs.id, { ...steal, tables: [], areas: [], guests: [{ id: b.id, tableId: null, chairs: [] }] });
  expect(await status(undoSeating(other, wedding.id, undo))).toBe(404);
  expect(await status(editArea(other, wedding.id, now.areas[0].id, { x: 3 }))).toBe(404);
  expect(await status(editArea(other, theirs.id, now.areas[0].id, { x: 3 }))).toBe(404);
  expect(await status(removeArea(other, theirs.id, now.areas[0].id))).toBe(404);
  expect(await chart()).toEqual(now);
});

const overlaps = (boxes: ReturnType<typeof floorBoxes>) => boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).map((b) => [a, b]));

test("ready halls: nothing covers anything, for every event, design and size", () => {
  for (const kind of ["wedding", "homecoming", "birthday", "corporate", "baby-shower"] as const) for (const design of HALL_KEYS) for (const count of [1, 2, 3, 5, 8, 10, 13, 25, 60, 150]) for (const seats of [1, 6, 10, 12, 16]) {
    const plan = hallPlan(kind, design, count, seats);
    if (!plan) { expect(count * seats, `${kind} ${design} ${count} ${seats}`).toBeGreaterThan(900); continue; }
    expect(overlaps(floorBoxes(plan)), `${kind} ${design} ${count} ${seats}`).toEqual([]);
    expect(plan.tables.filter((table) => table.shape !== "head")).toHaveLength(count);
    expect(Math.min(...floorBoxes(plan).flatMap((box) => [box.x, box.y]))).toBeGreaterThanOrEqual(0);
  }
  expect(hallPlan("wedding", "dance", 10, 10)!.areas.map((area) => area.name)).toContain("Poruwa");
});

test("a ready hall keeps tables, their guests and the host's own areas", async () => {
  await add(person("A"), person("B"));
  await addTables(ama, wedding.id, tables(3, 6, { group: "Family" }));
  await addArea(ama, wedding.id, { name: "Juice corner", w: 6, h: 4 });
  await addArea(ama, wedding.id, { name: "Poruwa", w: 20, h: 20, x: 5, y: 5 });
  await seatEveryone(ama, wedding.id);
  const before = await chart();
  await arrangeHall(ama, wedding.id, { design: "dance", count: 5, seats: 10 });
  const after = await chart();
  expect(after.guests).toEqual(before.guests);
  expect(after.tables.map((table) => [table.name, table.seats])).toEqual(expect.arrayContaining([["Table 1", 6], ["Table 3", 6], ["Table 5", 10], ["Head table", 6]]));
  expect(after.tables).toHaveLength(6);
  expect(after.areas.filter((area) => area.name === "Poruwa")).toMatchObject([{ id: before.areas[1].id, w: 10, h: 8 }]);
  expect(after.areas.map((area) => area.name)).toContain("Juice corner");
  expect(overlaps(floorBoxes(after))).toEqual([]);
  // Another design: the dance floor goes, everything else is used again.
  await arrangeHall(ama, wedding.id, { design: "long", count: 1, seats: 10 });
  expect([(await chart()).tables.length, (await chart()).areas.length]).toEqual([6, after.areas.length - 1]);
  await undoSeating(ama, wedding.id, undoTo(before, await chart()));
  expect(await chart()).toEqual(before);
  expect(await status(arrangeHall(other, wedding.id, { design: "long", count: 1, seats: 10 }))).toBe(404);
});

test("tables from before shapes and groups are round", async () => {
  await Table.collection.insertOne({ eventId: wedding._id, name: "Old table", seats: 8, x: 1, y: 1 } as never);
  expect(await listTables(ama, wedding.id)).toMatchObject([{ name: "Old table", group: "", shape: "round", turned: false }]);
});

test("new tables and areas never cover each other", async () => {
  await addArea(ama, wedding.id, { name: "Stage", w: 16, h: 6 });
  await addTables(ama, wedding.id, tables(12, 10));
  await addTables(ama, wedding.id, tables(4, 24, { shape: "long" }));
  await addTables(ama, wedding.id, tables(2, 50));
  const all = await chart();
  const boxes = floorBoxes(all);
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).toBe(false)));
  expect(freeSpot([], 8, 8)).toEqual({ x: 1, y: 1 });
  expect(tableBox(all.tables[0])).toMatchObject({ w: 8, h: 8 });
});

test("ready tasks are added once and follow the wedding date", async () => {
  await Promise.all([savePlannerSettings(ama, wedding.id, { readyTasks: true }), savePlannerSettings(ama, wedding.id, { readyTasks: true }).catch(() => {})]);
  const tasks = await listTasks(wedding);
  expect(new Set(tasks.map((t) => t.title)).size).toBe(tasks.length);
  expect(tasks[0].due).toBe("2027-03-10");
  await editPlannerItem(ama, wedding.id, "tasks", tasks[0].id, plannerSchemas.tasks.parse({ title: tasks[0].title, done: true }));
  expect((await listTasks(wedding)).find((t) => t.id === tasks[0].id)).toMatchObject({ done: true, due: "2027-03-10" });
  expect(await status(editPlannerItem(ama, homecoming.id, "tasks", tasks[0].id, { done: false }))).toBe(404);
  await removePlannerItem(ama, wedding.id, "tasks", tasks[0].id);
  expect(await Task.countDocuments()).toBe(tasks.length - 1);
});

test("the drinks estimate is one budget line, however often it is saved", async () => {
  const drinks = { drinkers: 50, hours: 4, perHour: 1, kinds: [{ name: "Beer", share: 100, servings: 2, price: 600 }] };
  await savePlannerSettings(ama, wedding.id, plannerSettingsSchema.parse({ drinks, addToBudget: true }));
  await savePlannerSettings(ama, wedding.id, plannerSettingsSchema.parse({ drinks: { ...drinks, drinkers: 60 }, addToBudget: true }));
  expect(await listCosts(wedding)).toMatchObject([{ title: "Drinks", estimated: drinksEstimate({ ...drinks, drinkers: 60 }).cost }]);
  expect(plannerSettingsSchema.safeParse({ drinks: { ...drinks, kinds: [{ ...drinks.kinds[0], share: 90 }] }, addToBudget: false }).success).toBe(false);
  expect(plannerSettingsSchema.safeParse({}).success).toBe(false);
});

test("guest photos wait for approval, and stay private to the event", async () => {
  await add(person("Nimal"), person("Kamala"), person("Home only", { eventIds: [homecoming.id] }));
  await goLive();
  const [nimal, kamala, home] = await Promise.all(["Nimal", "Kamala", "Home only"].map(token));
  expect(await status(uploadMedia(nimal, wedding.id, stream(photo)))).toBe(404); // the gallery is not bought
  await Event.updateOne({ _id: wedding._id }, { $set: { guestGallery: true } });
  await uploadMedia(nimal, wedding.id, stream(photo));
  expect(await status(uploadMedia(nimal, wedding.id, stream(Buffer.from("<html>not a photo</html>"))))).toBe(400);
  expect(await status(uploadMedia(nimal, homecoming.id, stream(photo)))).toBe(404);
  expect(await status(uploadMedia(nimal, wedding.id, stream(Buffer.concat([photo, Buffer.alloc(5 * 1024 * 1024)]))))).toBe(413);
  expect(await mongoose.connection.db!.collection("media.files").countDocuments()).toBe(1); // nothing left behind

  const [file] = await listMedia(ama, wedding.id);
  const media = (await Media.findById(file.id))!;
  expect(file).toMatchObject({ kind: "image", guestName: "Nimal", status: "pending" });
  expect(Buffer.from(await new Response(openMedia(media)).arrayBuffer()).equals(photo)).toBe(true);
  expect(Buffer.from(await new Response(openMedia(media, { start: 0, end: 3 })).arrayBuffer())).toEqual(photo.subarray(0, 4));
  expect(await status(readableMedia(null, file.id, nimal))).toBe("ok");
  expect(await status(readableMedia(null, file.id, kamala))).toBe(404);
  expect(await status(readableMedia(other, file.id, null))).toBe(404);
  expect(await status(readableMedia(null, file.id, null))).toBe(401);
  expect(await status(setMediaStatus(other, file.id, "approved"))).toBe(404);
  await setMediaStatus(ama, file.id, "approved");
  expect(await status(readableMedia(null, file.id, kamala))).toBe("ok");
  expect(await status(readableMedia(null, file.id, home))).toBe(404);
  expect(await mediaForGuest(wedding.id, "000000000000000000000000")).toHaveLength(1);

  const zip = unzipSync(new Uint8Array(await new Response(await zipMedia(ama, wedding.id)).arrayBuffer()));
  expect(Object.keys(zip)).toEqual(["001 Nimal.jpg"]);
  expect(Buffer.from(zip["001 Nimal.jpg"]).equals(photo)).toBe(true);
  await removeMedia(ama, file.id);
  expect(await mongoose.connection.db!.collection("media.chunks").countDocuments()).toBe(0);
});

test("deleting an unpaid event takes its plans with it, but keeps shared guests", async () => {
  await add(person("Both", { eventIds: [wedding.id, homecoming.id] }), person("Home only", { eventIds: [homecoming.id] }));
  await addTables(ama, homecoming.id, tables(1, 8));
  await savePlannerSettings(ama, homecoming.id, { readyTasks: true });
  await addPlannerItem(ama, wedding.id, "costs", plannerSchemas.costs.parse({ title: "Hall", category: "Other" }));
  await deleteEvent(ama, homecoming.id);
  expect((await listGuests(ama, wedding.id)).map((guest) => [guest.name, guest.invites.length])).toEqual([["Both", 1]]);
  expect([await Guest.countDocuments(), await Table.countDocuments(), await Task.countDocuments(), await Cost.countDocuments()]).toEqual([1, 0, 0, 1]);
});

test("help messages are read by admins only", async () => {
  await sendSupport(ama, { topic: "Payment", text: "Hello" });
  expect(await status(adminSupport(ama))).toBe(404);
});

test("a design idea needs a Signature plan, a phone number and some words, but no account", async () => {
  const input = { planId: "wedding-signature-custom", name: "Nadee", phone: "077 123 4567", idea: "Blue lotus" };
  for (const wrong of [{ planId: "wedding-complete" }, { planId: "birthday-essential" }, { phone: "" }, { idea: " " }, { name: "" }]) expect(designRequestSchema.safeParse({ ...input, ...wrong }).success).toBe(false);
  await sendDesignRequest(null, designRequestSchema.parse(input));
  const admin = { role: "admin" } as typeof ama;
  expect((await adminSupport(admin)).find((message) => message.text === "Blue lotus")).toMatchObject({ topic: "Signature Custom design idea", name: "Nadee", phone: "94771234567", email: "", handled: false });
});
