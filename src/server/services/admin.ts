import "server-only";
import { coversBoth } from "@/config/plans";
import { coupleNames, eventLabel } from "@/lib/draft";
import type { OrderStatus } from "@/lib/status";
import { notFoundError } from "@/server/errors";
import { Activity, Event, Order, Receipt, Support, User, type OrderDoc, type UserDoc } from "@/server/models";
import { idSchema } from "@/server/schemas";
import { albumsToDo } from "@/server/services/albums";
import { designsToDo } from "@/server/services/designs";
import { orderView } from "@/server/services/orders";

function onlyAdmin(user: UserDoc) {
  if (user.role !== "admin") throw notFoundError();
}

async function withPeople(orders: OrderDoc[]) {
  const ids = orders.map((o) => o.eventId);
  const [events, seconds, users] = await Promise.all([
    Event.find({ _id: { $in: ids } }),
    Event.find({ coveredBy: { $in: ids } }),
    User.find({ _id: { $in: orders.map((o) => o.ownerId) } }),
  ]);
  return orders.map((order) => {
    const event = events.find((e) => e._id.equals(order.eventId));
    const user = users.find((u) => u._id.equals(order.ownerId));
    const second = coversBoth(order.planId) ? seconds.find((e) => e.coveredBy?.equals(order.eventId)) : undefined;
    const types = [event, second].flatMap((e) => (e ? [eventLabel(e.draft).toLowerCase()] : []));
    return {
      ...orderView(order),
      event: event ? `${coupleNames(event.draft)}, ${types.join(" and ")}` : "Deleted invitation",
      customer: { name: user?.name ?? "Deleted account", email: user?.email ?? "", phone: user?.phone ?? "" },
    };
  });
}

export async function adminOverview(admin: UserDoc) {
  onlyAdmin(admin);
  const [waiting, customers, published, approved, activity, messages, designs, albums] = await Promise.all([
    Order.countDocuments({ status: "submitted" }),
    User.countDocuments({ role: "customer" }),
    Event.countDocuments({ status: "published" }),
    Order.aggregate<{ total: number }>([{ $match: { status: "approved" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
    Activity.find().sort({ createdAt: -1 }).limit(5),
    Support.countDocuments({ handled: false }),
    designsToDo(),
    albumsToDo(),
  ]);
  return {
    waiting, customers, published, messages, designs, albums, received: approved[0]?.total ?? 0,
    activity: activity.map((a) => ({ id: a.id as string, text: a.action, by: a.actorName, orderId: a.orderId?.toString(), at: a.createdAt.toISOString() })),
  };
}

export async function adminOrders(admin: UserDoc, status: OrderStatus) {
  onlyAdmin(admin);
  // Oldest first while waiting, so nobody is forgotten. Newest first afterwards.
  return withPeople(await Order.find({ status }).sort({ createdAt: status === "submitted" ? 1 : -1 }).limit(100));
}

export async function adminOrder(admin: UserDoc, id: string) {
  onlyAdmin(admin);
  const order = idSchema.safeParse(id).success ? await Order.findById(id) : null;
  if (!order) throw notFoundError();
  const [[view], receipt, reviewer] = await Promise.all([
    withPeople([order]),
    Receipt.findOne({ orderId: order._id }).select("contentType"),
    order.reviewedBy ? User.findById(order.reviewedBy) : null,
  ]);
  return { ...view, totalAfter: order.totalAfter, receiptType: receipt?.contentType, reviewer: reviewer?.name, reviewedAt: order.reviewedAt?.toISOString() };
}

export async function adminCustomers(admin: UserDoc) {
  onlyAdmin(admin);
  const users = await User.find({ role: "customer" }).sort({ createdAt: -1 }).limit(200);
  const events = await Event.find({ ownerId: { $in: users.map((u) => u._id) } });
  return users.map((user) => ({
    id: user.id as string, name: user.name, email: user.email, phone: user.phone, joined: user.createdAt.toISOString(),
    events: events.filter((e) => e.ownerId.equals(user._id)).map((e) => ({ id: e.id as string, name: `${coupleNames(e.draft)}, ${eventLabel(e.draft).toLowerCase()}`, status: e.status })),
  }));
}
