import { expect, test } from "vitest";
import { toCsv } from "@/lib/csv";
import { parseCsv, readGuestRows } from "@/lib/guest-import";
import { cleanPhone, fillMessage, replySummary, type GuestView } from "@/lib/guests";
import { budgetSummary, DEFAULT_KINDS, drinksEstimate, monthsBefore, readyBudget, readyTasks, servicesFor } from "@/lib/planner";
import { mediaType, readRange } from "@/server/services/gallery";

test("guest files: headers in any order, quotes, semicolons, Sinhala, and clear problems", () => {
  const { guests, problems } = readGuestRows(parseCsv('\uFEFFMobile;Guest name;Seats;Side;Group;Events\r\n771234567;"Perera; Nimal";2;Bride\'s side;friends;both\r\n+94 77 000 1111;සුනිල්;;Groom;;Wedding\r\n12;Bad Phone;1;;;\r\n;;;;;\r\n;;3;;;\r\n;Too Many;99;;;'));
  expect(guests).toEqual([
    { name: "Perera; Nimal", phone: "94771234567", seats: 2, side: "bride", category: "Friends", events: ["wedding", "homecoming"] },
    { name: "සුනිල්", phone: "94770001111", seats: 1, side: "groom", category: "Other", events: ["wedding"] },
  ]);
  expect(problems.map((p) => p.row)).toEqual([4, 6, 7]);
  expect(readGuestRows(parseCsv("Ama,077\nRavi,077")).problems[0].text).toContain("Name");
  expect(parseCsv('a,"b ""c""\nd"\n')).toEqual([["a", 'b "c"\nd'], [""]]);
});

test("exports stop formulas and can be imported again", () => {
  const csv = toCsv([["Name", "Phone"], ["=HYPERLINK(\"x\")", "94771234567"], ["@ama", ""], ["-1", -1]]);
  expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
  expect(csv).toContain("'@ama");
  expect(csv).toContain("'-1,-1");
  expect(readGuestRows(parseCsv(csv)).guests[0].name).toBe('=HYPERLINK("x")');
});

test("phones and messages", () => {
  expect(["077 123 4567", "771234567", "+94 (77) 123-4567"].map(cleanPhone)).toEqual(Array(3).fill("94771234567"));
  expect(fillMessage("Hi {name}, {couple}: {link} {other}", { name: "$& {link}", couple: "A & B", link: "L" })).toBe("Hi $& {link}, A & B: L {other}");
});

test("replies are counted per event", () => {
  const guest = (seats: number, answer?: "accept" | "maybe" | "decline", attending = 0) => ({ seats, invites: [{ eventId: "w", answer, attending, attendees: [], message: "" }] }) as unknown as GuestView;
  expect(replySummary([guest(4, "accept", 3), guest(2, "maybe", 2), guest(1, "decline"), guest(2)], "w")).toEqual({ invited: 4, seats: 9, replied: 3, coming: 3, accept: 1, maybe: 1, decline: 1, waiting: 1 });
  expect(replySummary([guest(4)], "h").invited).toBe(0);
});

test("task dates count back from the event", () => {
  expect(monthsBefore("2028-03-31", 1)).toBe("2028-02-29");
  expect(monthsBefore("2028-01-15", 12)).toBe("2027-01-15");
  expect(monthsBefore("2028-03-10", 0)).toBe("2028-03-10");
  for (const type of ["wedding", "homecoming"] as const) expect(new Set(readyTasks(type).map((t) => t.key)).size).toBe(readyTasks(type).length);
});

test("the budget counts vendors once and never shows a negative amount to pay", () => {
  const summary = budgetSummary(
    [{ id: "1", title: "Hall", category: "Venue and food", estimated: 500, actual: 600, paid: 200 }, { id: "2", title: "Cards", category: "Other", estimated: 50, actual: 0, paid: 80 }],
    [{ id: "3", name: "Band", category: "Music and entertainment", contact: "", phone: "", cost: 100, paid: 100, notes: "" }],
  );
  expect(summary).toMatchObject({ estimated: 650, actual: 700, paid: 380, expected: 750, toPay: 400 });
  expect(summary.categories.map((c) => c.category)).toEqual(["Venue and food", "Music and entertainment", "Other"]);
});

test("the drinks estimate rounds bottles up", () => {
  const kinds = DEFAULT_KINDS.map((kind, i) => ({ ...kind, price: [5000, 600, 4000][i] }));
  const estimate = drinksEstimate({ drinkers: 50, hours: 4, perHour: 1, kinds });
  expect(estimate.drinks).toBe(200);
  expect(estimate.kinds.map((k) => k.bottles)).toEqual([7, 40, 4]); // 100/15, 80/2, 20/5
  expect(estimate.cost).toBe(7 * 5000 + 40 * 600 + 4 * 4000);
  expect(drinksEstimate({ drinkers: 0, hours: 4, perHour: 1, kinds }).bottles).toBe(0);
});

test("files are recognised by their content", () => {
  expect(mediaType(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))?.kind).toBe("image");
  expect(mediaType(Buffer.from("\0\0\0\x18ftypmp42"))?.contentType).toBe("video/mp4");
  expect(mediaType(Buffer.from("\0\0\0\x18ftypheic"))).toBeNull();
  expect(mediaType(Buffer.from("<html><script>"))).toBeNull();
  expect(readRange("bytes=0-99", 50)).toEqual({ start: 0, end: 49 });
  expect(readRange("bytes=-10", 50)).toEqual({ start: 40, end: 49 });
  expect(readRange("bytes=60-", 50)).toBeNull();
  expect(readRange(null, 50)).toBeUndefined();
});

test("the ready budget uses the whole total, and a vendor replaces its estimate", () => {
  for (const type of ["wedding", "homecoming"] as const) {
    expect(servicesFor(type).reduce((sum, item) => sum + item.share[type], 0)).toBe(100);
    for (const total of [10_000, 1_234_567, 3_000_000]) expect(readyBudget(type, total).reduce((sum, item) => sum + item.amount, 0)).toBe(total);
  }
  const hall = { id: "1", title: "Hall", category: "Venue and food" as const, estimated: 500, actual: 0, paid: 0, key: "venue" };
  const vendor = { id: "2", name: "Lake Hall", category: "Venue and food" as const, contact: "", phone: "", cost: 400, paid: 100, notes: "", role: "venue" };
  expect(budgetSummary([hall], [vendor])).toMatchObject({ estimated: 500, actual: 400, paid: 100, expected: 400, toPay: 300 });
  expect(budgetSummary([hall], [{ ...vendor, cost: 0, paid: 0 }])).toMatchObject({ expected: 500, toPay: 500 }); // no price yet
});
