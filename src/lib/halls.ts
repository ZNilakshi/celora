import type { EventType } from "@/lib/invitation";
import { FLOOR, floorBoxes, floorEnd, freeSpot, tableDrawing, type AreaView, type TableShape, type TableView } from "@/lib/seating";

/** Ready arrangements of a hall. One square of the floor is about one foot. */
export const HALL_DESIGNS = {
  dance: { label: "Round tables, open middle", text: "Round tables on both sides, with space in the middle." },
  long: { label: "Long tables", text: "Family-style long tables in neat rows." },
  simple: { label: "Round tables only", text: "Every table faces the front. Best for many guests." },
  plain: { label: "Empty hall", text: "Only your tables, in rows. Add the rest yourself." },
} as const;
export type HallDesign = keyof typeof HALL_DESIGNS;
export const HALL_KEYS = Object.keys(HALL_DESIGNS) as HallDesign[];

type Item = [name: string, w: number, h: number];
type Front = { centre: Item; /** Beside the centre. */ near: [left: Item | null, right: Item | null]; /** In the corners. */ corners: [left: Item, right: Item]; head: boolean; middle: Item; bottom: [left: Item, right: Item] };
const CAKE: Item = ["Cake table", 5, 4], MUSIC: Item = ["DJ / Band", 10, 6], GIFTS: Item = ["Gift table", 6, 4], PHOTOS: Item = ["Photo corner", 8, 6], BUFFET: Item = ["Buffet", 14, 4], DRINKS: Item = ["Drinks table", 8, 4], LAMP: Item = ["Oil lamp", 3, 3], DANCE: Item = ["Dance floor", 17, 14];
const FRONTS: Record<EventType, Front> = {
  wedding: { centre: ["Poruwa", 10, 8], near: [LAMP, CAKE], corners: [MUSIC, ["Signing table", 6, 4]], head: true, middle: DANCE, bottom: [BUFFET, ["Bar", 8, 4]] },
  homecoming: { centre: ["Settee", 10, 5], near: [LAMP, CAKE], corners: [MUSIC, GIFTS], head: true, middle: DANCE, bottom: [BUFFET, ["Bar", 8, 4]] },
  birthday: { centre: ["Stage", 16, 6], near: [null, CAKE], corners: [MUSIC, GIFTS], head: false, middle: DANCE, bottom: [BUFFET, DRINKS] },
  corporate: { centre: ["Stage", 20, 8], near: [["Podium", 3, 3], null], corners: [["Registration", 8, 4], MUSIC], head: false, middle: ["Open space", 17, 14], bottom: [BUFFET, DRINKS] },
  "baby-shower": { centre: ["Settee", 10, 5], near: [null, CAKE], corners: [PHOTOS, GIFTS], head: false, middle: ["Games area", 17, 14], bottom: [BUFFET, DRINKS] },
};
const ENTRANCE: Item = ["Entrance", 8, 4];

/** Everything that can be dragged onto the floor, with the pieces this kind of event uses most first. */
export function areaPieces(kind: EventType): Item[] {
  const { centre, near, corners, middle, bottom } = FRONTS[kind];
  const all = [centre, ...near, ...corners, middle, ...bottom, ENTRANCE, ["Stage", 16, 6], ["Poruwa", 10, 8], ["Settee", 10, 5], LAMP, DANCE, CAKE, MUSIC, GIFTS, PHOTOS, DRINKS, ["Screen", 10, 3]].filter((item) => item !== null) as Item[];
  return all.filter((item, i) => all.findIndex((other) => other[0] === item[0]) === i);
}
export const TABLE_PIECES: { name: string; shape: TableShape; seats: number }[] = [
  { name: "Round table", shape: "round", seats: 10 }, { name: "Small round table", shape: "round", seats: 6 }, { name: "Long table", shape: "long", seats: 12 }, { name: "Head table", shape: "head", seats: 6 }, { name: "Couple's table", shape: "head", seats: 2 },
];

export type HallPlan = { tables: TableView[]; areas: AreaView[] };
/** New things have an id that starts with this until they are saved. */
export const NEW = "new-";

/**
 * Puts tables and areas in a ready arrangement. Tables that exist keep their name, seats and guests; missing ones are added.
 * Areas with the same name move to their new place, and the host's own areas go below. Usual pieces that this design does not have are left out. Gives null when it does not fit on the floor.
 */
export function hallPlan(kind: EventType, design: HallDesign, count: number, seats: number, present: HallPlan = { tables: [], areas: [] }): HallPlan | null {
  const front = FRONTS[kind];
  const full = design !== "plain";
  const look = design === "long" ? { shape: "long" as const, turned: true } : { shape: "round" as const, turned: false };
  const highest = Math.max(0, ...present.tables.map((table) => Number(table.name.match(/^Table (\d+)$/)?.[1] ?? 0)));
  const heads = present.tables.filter((table) => table.shape === "head");
  const guestTables: TableView[] = present.tables.filter((table) => table.shape !== "head").map((table) => ({ ...table, ...look }));
  for (let i = 1; guestTables.length < count; i++) guestTables.push({ id: `${NEW}${i}`, name: `Table ${highest + i}`, group: "", seats, x: 0, y: 0, ...look });

  // The middle of the hall is cut in blocks of columns, with a walkway between them.
  const sizes = guestTables.map(tableDrawing);
  const cell = { w: Math.max(6, ...sizes.map((size) => size.w)), h: Math.max(6, ...sizes.map((size) => size.h)) };
  const total = guestTables.length;
  const step = { x: cell.w + 1, y: cell.h + 2 };
  let blocks = design !== "dance" && total <= 12 ? 2 : 3;
  let each = 2;
  const AISLE = 2;
  const across = () => blocks * (each * step.x - 1) + (blocks - 1) * AISLE;
  while (across() + 2 > FLOOR.width && each > 1) each -= 1;
  while (across() + 2 > FLOOR.width && blocks > 1) blocks -= 1;
  while (Math.ceil(total / (blocks * each)) * step.y > FLOOR.height - 60 && blocks * ((each + 1) * step.x) + 6 < FLOOR.width) each += 1;
  const width = Math.max(full ? 50 : 0, across() + 2);
  const middle = width / 2;
  const left = middle - across() / 2;
  const columns = Array.from({ length: blocks * each }, (_, i) => ({ block: Math.floor(i / each), x: Math.round(left + i * step.x + Math.floor(i / each) * (AISLE - 1)) }));

  const areas: AreaView[] = [];
  const old = [...present.areas];
  const put = ([name, w, h]: Item, x: number, y: number) => {
    const at = old.findIndex((area) => area.name === name);
    const id = at >= 0 ? old.splice(at, 1)[0].id : `${NEW}area-${areas.length}`;
    areas.push({ id, name, w, h, x: Math.round(x), y: Math.round(y) });
  };
  const tables: TableView[] = [];
  let y = 1;
  if (full) {
    const [name, w, h] = front.centre;
    put([name, w, h], middle - w / 2, 1);
    const [nearLeft, nearRight] = front.near;
    if (nearLeft) put(nearLeft, middle - w / 2 - 1 - nearLeft[1], 1 + h - nearLeft[2]);
    if (nearRight) put(nearRight, middle + w / 2 + 1, 1 + h - nearRight[2]);
    put(front.corners[0], 1, 1);
    put(front.corners[1], width - 1 - front.corners[1][1], 1);
    y = 1 + Math.max(h, front.corners[0][2], front.corners[1][2]) + 2;
    if (front.head) {
      const head = heads.shift() ?? { id: `${NEW}head`, name: "Head table", group: "", shape: "head" as const, turned: false, seats: 6, x: 0, y: 0 };
      const size = tableDrawing({ ...head, turned: false });
      tables.push({ ...head, turned: false, x: Math.max(1, Math.round(middle - size.w / 2)), y: y - 1 });
      y += size.h + 1;
    }
  }

  const spots: { x: number; y: number }[] = [];
  const row = (free: number[]) => { for (const x of free.slice(0, total - spots.length)) spots.push({ x, y }); y += step.y; };
  if (design === "dance") {
    const [name, , h] = front.middle;
    const inner = blocks === 3 ? columns.filter((column) => column.block === 1) : [];
    const rows = Math.ceil((h + 2) / step.y);
    const top = y;
    const byMiddle = columns.filter((column) => column.block !== 1).map((column) => column.x).sort((a, b) => Math.abs(a + cell.w / 2 - middle) - Math.abs(b + cell.w / 2 - middle) || a - b);
    if (inner.length > 0) {
      for (let i = 0; i < rows; i++) row(byMiddle);
      const room = inner.at(-1)!.x + cell.w - inner[0].x;
      const deep = Math.min(rows * step.y - 2, h + 2);
      put([name, Math.min(24, room), deep], middle - Math.min(24, room) / 2, top + (rows * step.y - 2 - deep) / 2);
    } else {
      put(front.middle, middle - front.middle[1] / 2, y);
      y += h + 2;
    }
  }
  while (spots.length < total) {
    const rest = total - spots.length;
    // The last row stands in the middle.
    row(rest >= columns.length ? columns.map((column) => column.x) : Array.from({ length: rest }, (_, i) => Math.max(1, Math.round(middle - (rest * step.x - 1) / 2) + i * step.x)));
  }
  spots.sort((a, b) => a.y - b.y || a.x - b.x);
  guestTables.forEach((table, i) => {
    const size = tableDrawing(table);
    tables.push({ ...table, x: spots[i].x + Math.floor((cell.w - size.w) / 2), y: spots[i].y + Math.floor((cell.h - size.h) / 2) });
  });
  if (full) {
    put(front.bottom[0], 1, y);
    put(ENTRANCE, middle - ENTRANCE[1] / 2, y);
    put(front.bottom[1], width - 1 - front.bottom[1][1], y);
    y += 6;
  }

  for (const table of heads) { const size = tableDrawing(table); tables.push({ ...table, ...freeSpot(floorBoxes({ tables, areas }), size.w, size.h, width, y) }); }
  const usual = areaPieces(kind).map((item) => item[0]);
  const placed = areas.map((area) => area.name);
  for (const area of old.filter((item) => !usual.includes(item.name) || placed.includes(item.name))) areas.push({ ...area, ...freeSpot(floorBoxes({ tables, areas }), area.w, area.h, width, y) });
  const end = floorEnd(floorBoxes({ tables, areas }));
  return end.w <= FLOOR.width && end.h <= FLOOR.height ? { tables, areas } : null;
}
