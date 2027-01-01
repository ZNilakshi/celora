import "server-only";
import type { Model } from "mongoose";
import type { z } from "zod";
import { DEFAULT_KINDS, drinksEstimate, monthsBefore, readyBudget, readyTasks, type CostView, type DrinksPlan, type TaskView, type VendorView } from "@/lib/planner";
import { isCoupleEvent, type CoupleEvent } from "@/lib/event-types";
import { AppError, notFoundError } from "@/server/errors";
import { Cost, Event, Task, Vendor, type EventDoc, type UserDoc } from "@/server/models";
import { idSchema, type PlannerKind, type plannerSettingsSchema } from "@/server/schemas";
import { accessEvent } from "@/server/services/access";
import { listGuests } from "@/server/services/guests";

const MODELS = { tasks: Task, costs: Cost, vendors: Vendor } as unknown as Record<PlannerKind, Model<Record<string, unknown>>>;
const MAX_ITEMS = 300;

/** The planner is for weddings and homecomings only. */
async function plannerEvent(user: UserDoc, eventId: string) {
  const event = await accessEvent(user, eventId);
  if (!isCoupleEvent(event.draft.eventType)) throw new AppError(400, "The planner is for weddings and homecomings.");
  return event;
}

export async function listTasks(event: EventDoc): Promise<TaskView[]> {
  const tasks = await Task.find({ eventId: event._id }).sort({ createdAt: 1, _id: 1 });
  return tasks
    .map((task) => ({ id: task.id as string, title: task.title, done: task.done, monthsBefore: task.monthsBefore, due: task.dueDate ?? monthsBefore(event.draft.date, task.monthsBefore ?? 0) }))
    .sort((a, b) => a.due.localeCompare(b.due));
}
export async function listCosts(event: EventDoc): Promise<CostView[]> {
  const costs = await Cost.find({ eventId: event._id }).sort({ category: 1, createdAt: 1 });
  return costs.map((c) => ({ id: c.id, title: c.title, category: c.category, estimated: c.estimated, actual: c.actual, paid: c.paid, key: c.key }));
}
export async function listVendors(event: EventDoc): Promise<VendorView[]> {
  const vendors = await Vendor.find({ eventId: event._id }).sort({ category: 1, name: 1 });
  return vendors.map((v) => ({ id: v.id, name: v.name, category: v.category, contact: v.contact, phone: v.phone, cost: v.cost, paid: v.paid, notes: v.notes, role: v.role }));
}

/** The saved plan, or a start that uses the guests who said yes. */
export async function drinksPlan(user: UserDoc, event: EventDoc): Promise<DrinksPlan> {
  const saved = event.toObject().drinks;
  if (saved) return saved;
  const guests = await listGuests(user, event.id, true);
  const coming = guests.flatMap((guest) => guest.invites).filter((invite) => invite.eventId === event.id && invite.answer === "accept").reduce((sum, invite) => sum + invite.attending, 0);
  return { drinkers: coming, hours: 4, perHour: 1, kinds: DEFAULT_KINDS };
}

export async function addPlannerItem(user: UserDoc, eventId: string, kind: PlannerKind, input: Record<string, unknown>) {
  const event = await plannerEvent(user, eventId);
  if (kind === "tasks" && !input.dueDate) throw new AppError(400, "Choose a date for the task.");
  if ((await MODELS[kind].countDocuments({ eventId: event._id })) >= MAX_ITEMS) throw new AppError(400, `You can add up to ${MAX_ITEMS}.`);
  await MODELS[kind].create({ ...input, eventId: event._id });
}

export async function editPlannerItem(user: UserDoc, eventId: string, kind: PlannerKind, itemId: string, input: Record<string, unknown>) {
  const event = await plannerEvent(user, eventId);
  const found = idSchema.safeParse(itemId).success && (await MODELS[kind].findOneAndUpdate({ _id: itemId, eventId: event._id }, { $set: input }));
  if (!found) throw notFoundError();
}

export async function removePlannerItem(user: UserDoc, eventId: string, kind: PlannerKind, itemId: string) {
  const event = await plannerEvent(user, eventId);
  const found = idSchema.safeParse(itemId).success && (await MODELS[kind].findOneAndDelete({ _id: itemId, eventId: event._id }));
  if (!found) throw notFoundError();
}

export async function savePlannerSettings(user: UserDoc, eventId: string, input: z.output<typeof plannerSettingsSchema>) {
  const event = await plannerEvent(user, eventId);
  if ("budgetTotal" in input) {
    await Event.updateOne({ _id: event._id }, { $set: { budgetTotal: input.budgetTotal } });
  } else if ("drinks" in input) {
    await Event.updateOne({ _id: event._id }, { $set: { drinks: input.drinks } });
    // One line in the budget, updated each time.
    if (input.addToBudget) await Cost.updateOne({ eventId: event._id, key: "drinks" }, { $set: { estimated: drinksEstimate(input.drinks).cost }, $setOnInsert: { title: "Drinks", category: "Drinks", actual: 0, paid: 0 } }, { upsert: true });
  } else if ("readyBudget" in input) {
    const total = input.readyBudget;
    // What they already have stays as it is.
    await Cost.bulkWrite(readyBudget(event.draft.eventType as CoupleEvent, total).map(({ key, label, category, amount }) => ({
      updateOne: { filter: { eventId: event._id, key }, update: { $setOnInsert: { title: label, category, estimated: amount, actual: 0, paid: 0 } }, upsert: true },
    })));
    await Event.updateOne({ _id: event._id }, { $set: { budgetTotal: total } });
  } else {
    await Task.bulkWrite(readyTasks(event.draft.eventType as CoupleEvent).map((task) => ({
      updateOne: { filter: { eventId: event._id, key: task.key }, update: { $setOnInsert: { title: task.title, monthsBefore: task.months, done: false } }, upsert: true },
    })));
  }
}
