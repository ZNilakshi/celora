import { partySize, type GuestCategory, type GuestView, type Side } from "@/lib/guests";
import type { ReplyAnswer } from "@/lib/invitation";

/** Rules of the seating chart, used by the page and by the server. Sizes and places on the floor are in rem. */
export const SHAPE_LABELS = { round: "Round", long: "Long", head: "Head table" } as const;
export type TableShape = keyof typeof SHAPE_LABELS;
export const SHAPES = Object.keys(SHAPE_LABELS) as TableShape[];
export const MAX_TABLES = 150;
export const MAX_AREAS = 40;
export const MAX_CHAIRS = 50;
export const FLOOR = { width: 120, height: 320 };
export const AREA_SIZE = { min: 3, max: 60 };

export type TableView = { id: string; name: string; group: string; shape: TableShape; turned: boolean; seats: number; x: number; y: number };
export type AreaView = { id: string; name: string; x: number; y: number; w: number; h: number };
/** One invitation. All its people sit at the same table, each on a chair of their own. */
export type SeatGuest = { id: string; name: string; people: number; answer?: ReplyAnswer; names: string[]; side: Side; category: GuestCategory; tableId?: string; chairs: number[] };
export type Seating = { tables: TableView[]; areas: AreaView[]; guests: SeatGuest[] };
export type SeatChange = { id: string; tableId: string | null; chairs: number[] };
export type Sitter = { guest: SeatGuest; person: number };

/** Everyone who may come. Guests who said no are left out. */
export function toSeatGuests(guests: GuestView[], eventId: string): SeatGuest[] {
  return guests.flatMap((guest) => {
    const invite = guest.invites.find((item) => item.eventId === eventId);
    if (!invite || invite.answer === "decline") return [];
    return [{ id: guest.id, name: guest.name, people: partySize(invite, guest.seats), answer: invite.answer, names: invite.attendees, side: guest.side, category: guest.category, tableId: invite.tableId, chairs: invite.chairs ?? [] }];
  });
}

export const personName = ({ guest, person }: Sitter) => guest.names[person] || (person === 0 ? guest.name : `${guest.name}, guest ${person + 1}`);
export function initials(name: string) {
  const words = name.split(/[\s.,&]+/).filter((word) => word && !/^(mr|mrs|ms|miss|dr|rev|and|the)$/i.test(word));
  const first = (word = "") => [...new Intl.Segmenter().segment(word)][0]?.segment ?? "";
  const start = first(words[0]);
  // Sinhala and Tamil letters are wide, so one is enough.
  return (start + (words.length > 1 && /^[\u0000-\u024f]$/.test(start) ? first(words.at(-1)) : "")).toUpperCase() || "?";
}

export const guestsAt = (guests: SeatGuest[], tableId: string) => guests.filter((guest) => guest.tableId === tableId);
export const countPeople = (guests: { people: number }[]) => guests.reduce((sum, guest) => sum + guest.people, 0);

/** Who sits on each chair. Chair 1 is the first item. People without a chair of their own take the free ones; more people than chairs come after the last chair. */
export function chairPlan(seats: number, guests: SeatGuest[]): (Sitter | null)[] {
  const plan: (Sitter | null)[] = Array(seats).fill(null);
  const standing: Sitter[] = [];
  for (const guest of guests) {
    for (let person = 0; person < guest.people; person++) {
      const at = guest.chairs[person] - 1;
      if (at >= 0 && at < seats && !plan[at]) plan[at] = { guest, person };
      else standing.push({ guest, person });
    }
  }
  for (const sitter of standing) {
    const free = plan.indexOf(null);
    if (free < 0) plan.push(sitter);
    else plan[free] = sitter;
  }
  return plan;
}

/** Why a guest cannot sit at a table, in words for the host. */
export function seatProblem(table: TableView, guest: SeatGuest, guests: SeatGuest[]) {
  const free = Math.max(0, table.seats - countPeople(guestsAt(guests, table.id).filter((other) => other.id !== guest.id)));
  return guest.people > free ? `${guest.name} needs ${guest.people} ${guest.people === 1 ? "seat" : "seats"}, but ${table.name} has ${free} left.` : null;
}

/** The first chairs that are free: from the chair that was chosen, or side by side when there is room. */
function freeChairs(plan: (Sitter | null)[], people: number, from?: number) {
  const order = (start: number) => plan.map((_, i) => (start + i) % plan.length).filter((at) => !plan[at]).slice(0, people);
  if (from) return order(from - 1);
  const together = plan.findIndex((_, start) => Array.from({ length: people }, (_, i) => (start + i) % plan.length).every((at) => !plan[at]));
  return order(Math.max(0, together));
}

const chairsOf = (plan: (Sitter | null)[], guest: SeatGuest) => {
  const chairs: number[] = [];
  plan.forEach((sitter, at) => { if (sitter?.guest.id === guest.id) chairs[sitter.person] = at + 1; });
  return chairs;
};

/**
 * Seats a guest, or moves one person to another chair at the same table. A person already on that chair changes places.
 * Returns every guest that has to be saved. Check `seatProblem` first.
 */
export function seatChanges(table: TableView, guests: SeatGuest[], guest: SeatGuest, chair?: number, person?: number): SeatChange[] {
  const here = guestsAt(guests, table.id);
  const seated = here.some((other) => other.id === guest.id);
  if (seated && (!chair || person === undefined)) return [];
  const others = here.filter((other) => other.id !== guest.id);
  const plan = chairPlan(table.seats, seated ? here : others);
  if (seated) {
    const from = plan.findIndex((sitter) => sitter?.guest.id === guest.id && sitter.person === person);
    if (from < 0 || chair! > table.seats) return [];
    [plan[from], plan[chair! - 1]] = [plan[chair! - 1], plan[from]];
  } else {
    freeChairs(plan, guest.people, chair).forEach((at, i) => { plan[at] = { guest, person: i }; });
  }
  return [guest, ...others].map((item) => ({ id: item.id, tableId: table.id, chairs: chairsOf(plan, item) }))
    .filter((change) => (change.id === guest.id && !seated) || !sameList(change.chairs, guests.find((item) => item.id === change.id)!.chairs));
}

/** Finds a table for everyone without one. Families stay together, and the same side and category sit near each other. Head tables are left for the host. */
export function autoSeat({ tables, guests }: Pick<Seating, "tables" | "guests">): SeatChange[] {
  let now = guests;
  const key = (guest: SeatGuest) => `${guest.side} ${guest.category}`;
  const waiting = guests.filter((guest) => !guest.tableId && guest.people > 0);
  const size = new Map<string, number>();
  for (const guest of waiting) size.set(key(guest), (size.get(key(guest)) ?? 0) + guest.people);
  waiting.sort((a, b) => size.get(key(b))! - size.get(key(a))! || key(a).localeCompare(key(b)) || b.people - a.people);
  for (const guest of waiting) {
    const choices = tables.filter((table) => table.shape !== "head").map((table) => {
      const here = guestsAt(now, table.id);
      return { table, free: table.seats - countPeople(here), like: countPeople(here.filter((other) => key(other) === key(guest))), empty: here.length === 0 };
    }).filter((choice) => choice.free >= guest.people);
    choices.sort((a, b) => b.like - a.like || Number(b.empty) - Number(a.empty) || a.free - b.free);
    if (!choices[0]) continue;
    now = applySeats(now, seatChanges(choices[0].table, now, guest));
  }
  return now.filter((guest, i) => guest !== guests[i]).map((guest) => ({ id: guest.id, tableId: guest.tableId ?? null, chairs: guest.chairs }));
}

export function applySeats(guests: SeatGuest[], changes: SeatChange[]): SeatGuest[] {
  const byId = new Map(changes.map((change) => [change.id, change]));
  return guests.map((guest) => {
    const change = byId.get(guest.id);
    return change ? { ...guest, tableId: change.tableId ?? undefined, chairs: change.chairs } : guest;
  });
}

const sameList = (a: number[], b: number[]) => a.length === b.length && a.every((value, i) => value === b[i]);
export type SeatingUndo = { tables: TableView[]; areas: AreaView[]; guests: SeatChange[]; removeTables: string[]; removeAreas: string[] };
/** Only what has to change to get from `now` back to `before`, so other people's work stays. */
export function undoTo(before: Seating, now: Seating): SeatingUndo {
  const changed = <T extends { id: string }>(old: T[], current: T[]) => old.filter((item) => {
    const same = current.find((other) => other.id === item.id);
    return !same || (Object.keys(item) as (keyof T)[]).some((field) => item[field] !== same[field]);
  });
  const added = (old: { id: string }[], current: { id: string }[]) => current.filter((item) => !old.some((other) => other.id === item.id)).map((item) => item.id);
  return {
    tables: changed(before.tables, now.tables), areas: changed(before.areas, now.areas),
    removeTables: added(before.tables, now.tables), removeAreas: added(before.areas, now.areas),
    guests: now.guests.flatMap((guest) => {
      const old = before.guests.find((item) => item.id === guest.id);
      return old && (old.tableId !== guest.tableId || !sameList(old.chairs, guest.chairs)) ? [{ id: old.id, tableId: old.tableId ?? null, chairs: old.chairs }] : [];
    }),
  };
}

/* Drawing */
export const CHAIR = 1.7;
const STEP = 1.9;
const DEPTH = 3.4;
export type Box = { x: number; y: number; w: number; h: number };
/** Servers and browsers differ in the last digit of sin and cos, and the page must be the same in both. */
const even = (value: number) => Math.round(value * 1000) / 1000;
/** The size of a table with its chairs, its top, and the middle of each chair, all from its left upper corner. */
export function tableDrawing({ shape, turned, seats }: Pick<TableView, "shape" | "turned" | "seats">) {
  if (shape === "round") {
    const ring = Math.max(3.1, (seats * STEP) / (2 * Math.PI));
    const size = Math.ceil(2 * ring + CHAIR);
    const top = ring - CHAIR / 2 - 0.2;
    return {
      w: size, h: size, top: { x: size / 2 - top, y: size / 2 - top, w: 2 * top, h: 2 * top },
      chairs: Array.from({ length: seats }, (_, i) => { const turn = (i / seats) * 2 * Math.PI; return { x: even(size / 2 + ring * Math.sin(turn)), y: even(size / 2 - ring * Math.cos(turn)) }; }),
    };
  }
  const upper = shape === "head" ? seats : Math.ceil(seats / 2);
  const long = Math.ceil(Math.max(6, upper * STEP + 0.4));
  const deep = shape === "head" ? 6 : 8;
  const row = (count: number, y: number) => Array.from({ length: count }, (_, i) => ({ x: long / 2 + (i - (count - 1) / 2) * STEP, y }));
  const chairs = [...row(upper, 1), ...row(seats - upper, deep - 1)];
  const top = { x: 0.2, y: 2.1, w: long - 0.4, h: deep === 6 ? DEPTH : deep - 4.2 };
  const flip = <T extends { x: number; y: number }>(place: T) => ({ ...place, x: place.y, y: place.x });
  return turned
    ? { w: deep, h: long, top: { x: top.y, y: top.x, w: top.h, h: top.w }, chairs: chairs.map(flip) }
    : { w: long, h: deep, top, chairs };
}
export const tableBox = (table: TableView): Box => { const { w, h } = tableDrawing(table); return { x: table.x, y: table.y, w, h }; };
export const floorBoxes = ({ tables, areas }: Pick<Seating, "tables" | "areas">): Box[] => [...tables.map(tableBox), ...areas];
/** How much of the floor is in use. */
export const floorEnd = (boxes: Box[]) => ({ w: Math.max(12, ...boxes.map((box) => box.x + box.w)), h: Math.max(12, ...boxes.map((box) => box.y + box.h)) });

/** The first place, row by row, where something new touches nothing else. */
export function freeSpot(boxes: Box[], w: number, h: number, width = floorEnd(boxes).w + 1, from = 1) {
  const right = Math.min(FLOOR.width, Math.max(38, width, w + 2));
  for (let y = from; y + h < FLOOR.height; y++) {
    for (let x = 1; x + w <= right;) {
      const hit = boxes.find((box) => x < box.x + box.w + 1 && box.x < x + w + 1 && y < box.y + box.h + 1 && box.y < y + h + 1);
      if (!hit) return { x, y };
      x = Math.ceil(hit.x + hit.w + 1);
    }
  }
  return { x: 1, y: 1 };
}
/** Keeps something inside the floor, on whole steps so things line up. */
export const onFloor = (place: { x: number; y: number }, { w, h }: { w: number; h: number }) => ({
  x: Math.min(Math.floor(FLOOR.width - w), Math.max(0, Math.round(place.x))), y: Math.min(Math.floor(FLOOR.height - h), Math.max(0, Math.round(place.y))),
});
