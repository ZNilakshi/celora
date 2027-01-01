import type { CoupleEvent } from "@/lib/event-types";

export const COST_CATEGORIES = ["Venue and food", "Clothes and jewellery", "Photos and video", "Flowers and decorations", "Music and entertainment", "Poruwa and ceremony", "Drinks", "Invitations and gifts", "Transport", "Other"] as const;
export type CostCategory = (typeof COST_CATEGORIES)[number];

export type TaskView = { id: string; title: string; done: boolean; /** "YYYY-MM-DD" */ due: string; monthsBefore?: number };
export type CostView = { id: string; title: string; category: CostCategory; estimated: number; actual: number; paid: number; /** From the ready budget: which service it is for. */ key?: string };
export type VendorView = { id: string; name: string; category: CostCategory; contact: string; phone: string; cost: number; paid: number; notes: string; /** The key of a service, when they chose one. */ role?: string };

/** The same day some months earlier, or that month's last day. */
export function monthsBefore(date: string, months: number) {
  const [year, month, day] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 - months, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

type Ready = { key: string; title: string; months: number };
const task = (months: number, key: string, title: string): Ready => ({ months, key, title });
const WEDDING_TASKS = [
  task(12, "budget", "Agree on a total budget"), task(12, "date", "Choose the date and nekath times"), task(12, "venue", "Visit and book the venue"),
  task(9, "photographer", "Book the photographer and videographer"), task(9, "guest-list", "Write the first guest list"), task(9, "registrar", "Ask the registrar what documents you need"),
  task(6, "clothes", "Order the wedding clothes"), task(6, "poruwa", "Book the poruwa, flowers and decorations"), task(6, "music", "Book the music and dancers"),
  task(4, "jewellery", "Choose the rings and jewellery"), task(4, "menu", "Taste and choose the menu"), task(4, "transport", "Arrange the cars"),
  task(3, "invitation", "Finish and publish your invitation"), task(3, "send", "Send the invitation links to your guests"), task(3, "makeup", "Book hair and make-up, with a trial"),
  task(2, "replies", "Remind guests who have not replied"), task(2, "cake", "Order the cake and gifts for guests"), task(2, "fitting", "Go to the clothes fitting"),
  task(1, "seating", "Arrange the tables"), task(1, "numbers", "Give the final number of guests to the venue"), task(1, "drinks", "Buy the drinks"), task(1, "payments", "Check what is still to pay each vendor"),
  task(0, "documents", "Keep rings and documents ready in one bag"),
];
const HOMECOMING_TASKS = [
  task(6, "budget", "Agree on a budget for the homecoming"), task(6, "venue", "Visit and book the venue"), task(4, "clothes", "Choose the homecoming clothes"),
  task(4, "photographer", "Book the photographer"), task(3, "decor", "Book the flowers and decorations"), task(3, "menu", "Choose the menu"), task(3, "guest-list", "Finish the guest list"),
  task(2, "send", "Send the invitation links to your guests"), task(2, "music", "Book the music"), task(1, "seating", "Arrange the tables"),
  task(1, "numbers", "Give the final number of guests to the venue"), task(1, "payments", "Check what is still to pay each vendor"), task(0, "gifts", "Pack the gifts for guests"),
];
export const readyTasks = (type: CoupleEvent) => (type === "wedding" ? WEDDING_TASKS : HOMECOMING_TASKS);

/** What a wedding or homecoming usually needs. `share` is its percent of a ready budget, and `hire` is false when it is not a vendor. */
export type Service = { key: string; label: string; category: CostCategory; share: Record<CoupleEvent, number>; hire: boolean };
const service = (key: string, label: string, category: CostCategory, wedding: number, homecoming: number, hire = true): Service => ({ key, label, category, share: { wedding, homecoming }, hire });
export const SERVICES: Service[] = [
  service("venue", "Hall and food", "Venue and food", 45, 52),
  service("photographer", "Photographer", "Photos and video", 9, 8),
  service("video", "Videographer", "Photos and video", 5, 4),
  service("decor", "Flowers and decorations", "Flowers and decorations", 9, 10),
  service("poruwa", "Poruwa and ceremony", "Poruwa and ceremony", 3, 0),
  service("dancers", "Dancers and drummers", "Music and entertainment", 2, 0),
  service("music", "Band or DJ", "Music and entertainment", 4, 5),
  service("clothes", "Clothes and jewellery", "Clothes and jewellery", 8, 7),
  service("makeup", "Hair and make-up", "Clothes and jewellery", 4, 4),
  service("cake", "Cake and gifts", "Invitations and gifts", 3, 3),
  service("transport", "Wedding car", "Transport", 2, 2),
  service("drinks", "Drinks", "Drinks", 4, 3, false),
  service("extra", "Extra, for surprises", "Other", 2, 2, false),
];
export const servicesFor = (type: CoupleEvent) => SERVICES.filter((item) => item.share[type] > 0);
/** The ready budget: the total, divided between the usual costs in full hundreds. The last one takes what is left. */
export function readyBudget(type: CoupleEvent, total: number) {
  const items = servicesFor(type).map((item) => ({ ...item, amount: Math.round((total * item.share[type]) / 10_000) * 100 }));
  const last = items.at(-1)!;
  last.amount = Math.max(0, last.amount + total - items.reduce((sum, item) => sum + item.amount, 0));
  return items;
}

/** The vendors that do what this cost is for. Their price takes the place of its own. */
export const vendorsOf = (cost: CostView, vendors: VendorView[]) => (cost.key ? vendors.filter((vendor) => vendor.role === cost.key && vendor.cost > 0) : []);

/** Vendors count too, so nothing has to be typed twice. */
export function budgetSummary(costs: CostView[], vendors: VendorView[]) {
  const matched = new Set(costs.flatMap((cost) => vendorsOf(cost, vendors)));
  const rows = [
    ...costs.map((cost) => {
      const { category, estimated, actual, paid } = cost;
      const found = vendorsOf(cost, vendors);
      if (!found.length) return { category, estimated, actual, paid };
      return { category, estimated, actual: found.reduce((sum, vendor) => sum + vendor.cost, 0), paid: Math.max(paid, found.reduce((sum, vendor) => sum + vendor.paid, 0)) };
    }),
    ...vendors.filter((vendor) => !matched.has(vendor)).map(({ category, cost, paid }) => ({ category, estimated: cost, actual: cost, paid })),
  ].map((row) => ({ ...row, expected: row.actual || row.estimated, toPay: Math.max(0, (row.actual || row.estimated) - row.paid) }));
  const add = (list: typeof rows) => list.reduce(
    (sum, row) => ({ estimated: sum.estimated + row.estimated, actual: sum.actual + row.actual, paid: sum.paid + row.paid, expected: sum.expected + row.expected, toPay: sum.toPay + row.toPay }),
    { estimated: 0, actual: 0, paid: 0, expected: 0, toPay: 0 },
  );
  return {
    ...add(rows),
    categories: COST_CATEGORIES.map((category) => ({ category, ...add(rows.filter((row) => row.category === category)) })).filter((item) => item.expected || item.paid),
  };
}

export type DrinkKind = { name: string; /** Percent of all drinks */ share: number; /** Drinks in one bottle */ servings: number; /** Price of one bottle, typed by the host */ price: number };
export type DrinksPlan = { drinkers: number; hours: number; perHour: number; kinds: DrinkKind[] };
export const DEFAULT_KINDS: DrinkKind[] = [
  { name: "Arrack or whisky (750 ml)", share: 50, servings: 15, price: 0 },
  { name: "Beer (625 ml)", share: 40, servings: 2, price: 0 },
  { name: "Wine (750 ml)", share: 10, servings: 5, price: 0 },
];
export function drinksEstimate(plan: DrinksPlan) {
  const drinks = plan.drinkers * plan.hours * plan.perHour;
  const kinds = plan.kinds.map((kind) => {
    // Rounded first, so 0.1 + 0.2 style errors never add a bottle.
    const bottles = Math.ceil(Number(((drinks * kind.share) / 100 / kind.servings).toFixed(6)));
    return { ...kind, bottles, cost: bottles * kind.price };
  });
  return { drinks: Math.ceil(drinks), kinds, bottles: kinds.reduce((sum, k) => sum + k.bottles, 0), cost: kinds.reduce((sum, k) => sum + k.cost, 0) };
}
