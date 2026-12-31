import "server-only";
import type { z } from "zod";
import { autoSeat, chairPlan, countPeople, floorBoxes, freeSpot, guestsAt, MAX_AREAS, MAX_TABLES, onFloor, seatChanges, seatProblem, tableDrawing, toSeatGuests, type AreaView, type SeatChange, type SeatGuest, type TableView } from "@/lib/seating";
import { hallPlan, NEW } from "@/lib/halls";
import { AppError, notFoundError } from "@/server/errors";
import { Event, FloorArea, Guest, Table, type EventDoc, type UserDoc } from "@/server/models";
import { idSchema, type addAreaSchema, type addTablesSchema, type areaSchema, type hallSchema, type seatSchema, type tableSchema, type undoSeatingSchema } from "@/server/schemas";
import { accessEvent } from "@/server/services/access";
import { listGuests } from "@/server/services/guests";

/** Sorted by id, which is the order they were made in, also after a removed one is put back. A dev server that was not restarted does not know the newer fields yet. */
async function tablesOf(event: EventDoc): Promise<TableView[]> {
  const tables = await Table.find({ eventId: event._id }).sort({ _id: 1 });
  return tables.map((table) => ({ id: table.id, name: table.name, group: table.group ?? "", shape: table.shape ?? "round", turned: table.turned ?? false, seats: table.seats, x: table.x, y: table.y }));
}
async function areasOf(event: EventDoc): Promise<AreaView[]> {
  const areas = await FloorArea.find({ eventId: event._id }).sort({ _id: 1 });
  return areas.map((area) => ({ id: area.id, name: area.name, x: area.x, y: area.y, w: area.w, h: area.h }));
}
export const listTables = async (user: UserDoc, eventId: string) => tablesOf(await accessEvent(user, eventId));
export const listAreas = async (user: UserDoc, eventId: string) => areasOf(await accessEvent(user, eventId));
/** Everyone who may come. */
export const seatGuests = async (user: UserDoc, eventId: string) => toSeatGuests(await listGuests(user, eventId, true), eventId);

export async function addTables(user: UserDoc, eventId: string, { count, seats, shape, group, name, turned, x, y }: z.output<typeof addTablesSchema>) {
  const event = await accessEvent(user, eventId);
  const [present, areas] = await Promise.all([tablesOf(event), areasOf(event)]);
  if (present.length + count > MAX_TABLES) throw new AppError(400, `You can have up to ${MAX_TABLES} tables.`);
  const highest = Math.max(0, ...present.map((table) => Number(table.name.match(/^Table (\d+)$/)?.[1] ?? 0)));
  const boxes = floorBoxes({ tables: present, areas });
  const { w, h } = tableDrawing({ shape, seats, turned });
  await Table.insertMany(Array.from({ length: count }, (_, i) => {
    const place = i === 0 && x !== undefined && y !== undefined ? onFloor({ x, y }, { w, h }) : freeSpot(boxes, w, h);
    boxes.push({ ...place, w, h });
    return { eventId: event._id, name: count === 1 && name ? name : `Table ${highest + i + 1}`, group, shape, turned, seats, ...place };
  }));
}

/** Arranges the whole hall. Tables keep their guests. Usual pieces that the design does not have go away; undo brings them back. */
export async function arrangeHall(user: UserDoc, eventId: string, { design, count, seats }: z.output<typeof hallSchema>) {
  const event = await accessEvent(user, eventId);
  const [tables, areas] = await Promise.all([tablesOf(event), areasOf(event)]);
  const plan = hallPlan(event.draft.eventType, design, count, seats, { tables, areas });
  if (!plan || plan.areas.length > MAX_AREAS || plan.tables.length > MAX_TABLES) throw new AppError(400, "That is too much for one hall. Try fewer tables, or fewer seats at each.");
  const isNew = (item: { id: string }) => item.id.startsWith(NEW);
  const add = <T extends { id: string }>(items: T[]) => items.filter(isNew).map((item) => ({ ...item, id: undefined, eventId: event._id }));
  await Promise.all([
    FloorArea.deleteMany({ eventId: event._id, _id: { $in: areas.filter((area) => !plan.areas.some((item) => item.id === area.id)).map((area) => area.id) } }),
    Table.insertMany(add(plan.tables)), FloorArea.insertMany(add(plan.areas)),
    ...plan.tables.filter((table) => !isNew(table)).map(({ id, x, y, shape, turned }) => Table.updateOne({ _id: id, eventId: event._id }, { $set: { x, y, shape, turned } })),
    ...plan.areas.filter((area) => !isNew(area)).map(({ id, x, y, w, h }) => FloorArea.updateOne({ _id: id, eventId: event._id }, { $set: { x, y, w, h } })),
  ]);
}

async function findTable(user: UserDoc, eventId: string, tableId: string) {
  const event = await accessEvent(user, eventId);
  const table = idSchema.safeParse(tableId).success ? await Table.findOne({ _id: tableId, eventId: event._id }) : null;
  if (!table) throw notFoundError();
  return { event, table };
}

export async function editTable(user: UserDoc, eventId: string, tableId: string, input: z.output<typeof tableSchema>) {
  const { table } = await findTable(user, eventId, tableId);
  if (input.seats !== undefined && input.seats < table.seats) {
    const seated = countPeople(guestsAt(await seatGuests(user, eventId), tableId));
    if (input.seats < seated) throw new AppError(409, `${seated} people sit here. Move some of them first.`);
  }
  table.set(input);
  await table.save();
}

const leaveTables = (event: EventDoc, tableIds: unknown[]) =>
  Guest.updateMany({ invites: { $elemMatch: { eventId: event._id, tableId: { $in: tableIds } } } }, { $unset: { "invites.$.tableId": 1, "invites.$.chairs": 1 } });

/** Its guests go back to the unseated list. */
export async function removeTable(user: UserDoc, eventId: string, tableId: string) {
  const { event, table } = await findTable(user, eventId, tableId);
  await leaveTables(event, [table._id]);
  await table.deleteOne();
}

export async function addArea(user: UserDoc, eventId: string, { x, y, ...input }: z.output<typeof addAreaSchema>) {
  const event = await accessEvent(user, eventId);
  const [tables, areas] = await Promise.all([tablesOf(event), areasOf(event)]);
  if (areas.length >= MAX_AREAS) throw new AppError(400, `You can have up to ${MAX_AREAS} areas.`);
  await FloorArea.create({ eventId: event._id, ...input, ...(x !== undefined && y !== undefined ? onFloor({ x, y }, input) : freeSpot(floorBoxes({ tables, areas }), input.w, input.h)) });
}

async function findArea(user: UserDoc, eventId: string, areaId: string) {
  const event = await accessEvent(user, eventId);
  const area = idSchema.safeParse(areaId).success ? await FloorArea.findOne({ _id: areaId, eventId: event._id }) : null;
  if (!area) throw notFoundError();
  return area;
}
export async function editArea(user: UserDoc, eventId: string, areaId: string, input: z.output<typeof areaSchema>) {
  const area = await findArea(user, eventId, areaId);
  area.set(input);
  await area.save();
}
export const removeArea = async (user: UserDoc, eventId: string, areaId: string) => void (await (await findArea(user, eventId, areaId)).deleteOne());

async function saveSeats(event: EventDoc, changes: SeatChange[]) {
  if (changes.length === 0) return;
  await Guest.bulkWrite(changes.map(({ id, tableId, chairs }) => ({
    updateOne: {
      // Someone who said no in the meantime is not seated.
      filter: { _id: id, invites: { $elemMatch: { eventId: event._id, ...(tableId && { answer: { $ne: "decline" as const } }) } } },
      update: tableId ? { $set: { "invites.$.tableId": tableId, "invites.$.chairs": chairs } } : { $unset: { "invites.$.tableId": 1, "invites.$.chairs": 1 } },
    },
  })));
}

/** Seats a guest at a table or takes them off it. With a chair and a person, that person changes chairs. */
export async function seatGuest(user: UserDoc, eventId: string, { guestId, tableId, chair, person }: z.output<typeof seatSchema>) {
  const event = await accessEvent(user, eventId);
  const views = await listGuests(user, eventId, true);
  const view = views.find((guest) => guest.id === guestId);
  if (!view) throw notFoundError();
  if (!tableId) return saveSeats(event, [{ id: guestId, tableId: null, chairs: [] }]);
  const table = (await tablesOf(event)).find((item) => item.id === tableId);
  if (!table) throw notFoundError();
  const guests = toSeatGuests(views, eventId);
  const guest = guests.find((item) => item.id === guestId);
  if (!guest) throw new AppError(400, `${view.name} is not coming.`);
  const problem = seatProblem(table, guest, guests);
  if (problem) throw new AppError(409, problem);
  await saveSeats(event, seatChanges(table, guests, guest, chair, person));
}

/** Seats everyone who has no table yet, as far as there is room. */
export async function seatEveryone(user: UserDoc, eventId: string) {
  const event = await accessEvent(user, eventId);
  const [tables, guests] = await Promise.all([tablesOf(event), seatGuests(user, eventId)]);
  const changes = autoSeat({ tables, guests });
  await saveSeats(event, changes);
  const waiting = guests.filter((guest) => !guest.tableId && guest.people > 0);
  const seated = waiting.filter((guest) => changes.some((change) => change.id === guest.id)).length;
  return { seated, left: waiting.length - seated };
}

/** Puts back what the host just changed. Seat limits still hold: a guest who no longer fits stays without a table. */
export async function undoSeating(user: UserDoc, eventId: string, undo: z.output<typeof undoSeatingSchema>) {
  const event = await accessEvent(user, eventId);
  const [tables, areas] = await Promise.all([tablesOf(event), areasOf(event)]);
  const fresh = (items: { id: string }[], present: { id: string }[]) => items.filter((item) => !present.some((other) => other.id === item.id)).map((item) => item.id);
  const [newTables, newAreas] = [fresh(undo.tables, tables), fresh(undo.areas, areas)];
  if (tables.length + newTables.length > MAX_TABLES + undo.removeTables.length || areas.length + newAreas.length > MAX_AREAS + undo.removeAreas.length) throw new AppError(400, "There is no room to put this back.");
  // An id that belongs to someone else's hall is never touched.
  if ((await Table.exists({ _id: { $in: newTables } })) || (await FloorArea.exists({ _id: { $in: newAreas } }))) throw notFoundError();
  await leaveTables(event, undo.removeTables);
  await Promise.all([
    Table.deleteMany({ _id: { $in: undo.removeTables }, eventId: event._id }), FloorArea.deleteMany({ _id: { $in: undo.removeAreas }, eventId: event._id }),
    ...undo.tables.map(({ id, ...table }) => Table.updateOne({ _id: id, eventId: event._id }, { $set: table }, { upsert: true })),
    ...undo.areas.map(({ id, ...area }) => FloorArea.updateOne({ _id: id, eventId: event._id }, { $set: area }, { upsert: true })),
  ]);
  const [now, guests] = await Promise.all([tablesOf(event), seatGuests(user, eventId)]);
  const moving = new Map(undo.guests.map((change) => [change.id, change]));
  const settled: SeatGuest[] = guests.filter((guest) => !moving.has(guest.id));
  let left = 0;
  const changes = guests.flatMap((guest): SeatChange[] => {
    const change = moving.get(guest.id);
    if (!change) return [];
    const table = change.tableId ? now.find((item) => item.id === change.tableId) : undefined;
    const fits = table && !seatProblem(table, guest, settled);
    if (change.tableId && !fits) left += 1;
    if (!fits) return [{ id: guest.id, tableId: null, chairs: [] }];
    settled.push({ ...guest, tableId: table.id, chairs: change.chairs });
    return [change];
  });
  await saveSeats(event, changes);
  return { left };
}

export async function publishSeating(user: UserDoc, eventId: string, published: boolean) {
  const event = await accessEvent(user, eventId);
  await Event.updateOne({ _id: event._id }, { $set: { seatingPublished: published } });
}

export async function seatingRows(user: UserDoc, eventId: string) {
  const [tables, guests] = await Promise.all([listTables(user, eventId), seatGuests(user, eventId)]);
  const line = (table: string, guest: SeatGuest, chairs = "", group = "") => [table, guest.name, guest.people, guest.names.join(", "), chairs, group];
  return [
    ["Table", "Guest", "People", "Names", "Chairs", "Table group"],
    ...tables.flatMap((table) => {
      const here = guestsAt(guests, table.id);
      const plan = chairPlan(table.seats, here);
      return here.map((guest) => line(table.name, guest, plan.flatMap((sitter, at) => (sitter?.guest.id === guest.id ? [at + 1] : [])).join(", "), table.group));
    }),
    ...guests.filter((guest) => !guest.tableId).map((guest) => line("No table yet", guest)),
  ];
}
