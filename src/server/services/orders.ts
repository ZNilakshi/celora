import "server-only";
import type { Types } from "mongoose";
import type { z } from "zod";
import { coversBoth, PLANS } from "@/config/plans";
import { EVENT_KINDS } from "@/lib/event-types";
import { planOptions, quote } from "@/lib/pricing";
import { AppError, notFoundError } from "@/server/errors";
import { Activity, Event, Order, Receipt, type OrderDoc, type UserDoc } from "@/server/models";
import { idSchema, type orderSchema, type reviewSchema } from "@/server/schemas";
import { ownPackage } from "@/server/services/events";
import { getBankDetails } from "@/server/services/settings";

export const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;

/** Trusts the file's own first bytes, not its name or the type the browser claims. */
export function receiptType(data: Buffer) {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (data.subarray(0, 4).toString("latin1") === "RIFF" && data.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  if (data.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  return null;
}

export function orderView(order: OrderDoc) {
  return {
    id: order.id as string,
    planId: order.planId,
    planName: PLANS.find((p) => p.id === order.planId)?.name ?? order.planId,
    guestGallery: order.guestGallery,
    amount: order.amount,
    status: order.status,
    reference: order.reference,
    reason: order.reason,
    createdAt: order.createdAt.toISOString(),
  };
}

export async function choosePlan(user: UserDoc, eventId: string, planId: string) {
  const { main } = await ownPackage(user, eventId);
  if (!planOptions(EVENT_KINDS[main.draft.eventType].group, main.planId).some((plan) => plan.id === planId)) throw new AppError(400, "You cannot change to this plan.");
  if (await Order.exists({ eventId: main._id, status: "submitted" })) throw new AppError(409, "Please wait until we have checked your payment.");
  await Event.updateOne({ _id: main._id }, { $set: { chosenPlanId: planId } });
}

export async function submitPayment(user: UserDoc, eventId: string, input: z.output<typeof orderSchema>, file: Buffer) {
  const { main: event, second } = await ownPackage(user, eventId);
  if (!(await getBankDetails())) throw new AppError(503, "Payments are not open yet.");
  if (file.length > MAX_RECEIPT_BYTES) throw new AppError(413, "The bank slip must be 5 MB or smaller.");
  const contentType = receiptType(file);
  if (!contentType) throw new AppError(400, "Upload the bank slip as a JPG, PNG, WebP or PDF file.");

  const price = quote(EVENT_KINDS[event.draft.eventType].group, event, input.planId, input.guestGallery);
  if (!price) throw new AppError(400, "You cannot change to this plan.");
  if (price.amount !== input.expectedAmount) throw new AppError(409, "The price has changed. Refresh the page and check the new total.");

  let order: OrderDoc;
  try {
    order = await Order.create({
      eventId: event._id, ownerId: user._id, planId: price.plan.id, guestGallery: price.guestGallery,
      amount: price.amount, totalAfter: price.total, reference: input.reference,
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new AppError(409, "We are already checking a payment for this invitation.");
    throw error;
  }
  try {
    await Receipt.create({ orderId: order._id, ownerId: user._id, contentType, data: file });
  } catch (error) {
    await Order.deleteOne({ _id: order._id }); // never leave a payment without its slip
    throw error;
  }
  await Event.updateOne({ _id: event._id }, { $set: { chosenPlanId: price.plan.id } });
  // A plan for one invitation leaves the other as an ordinary draft of its own.
  if (second && !coversBoth(price.plan.id)) await Event.updateOne({ _id: second._id }, { $unset: { coveredBy: 1 }, $set: { status: "draft" } });
  // An upgrade of a paid or published invitation leaves it as it is.
  await Event.updateMany({ ...inPackage(event._id), status: { $in: ["draft", "rejected"] } }, { $set: { status: "payment_submitted" } });
  return order;
}

export function eventOrders(user: UserDoc, eventId: string) {
  return Order.find({ eventId, ownerId: user._id }).sort({ createdAt: -1 });
}

export async function findReceipt(user: UserDoc, orderId: string) {
  if (!idSchema.safeParse(orderId).success) throw notFoundError();
  const receipt = await Receipt.findOne({ orderId, ...(user.role === "admin" ? {} : { ownerId: user._id }) });
  if (!receipt) throw notFoundError();
  return receipt;
}

/** The main invitation and its second one. */
const inPackage = (mainId: Types.ObjectId) => ({ $or: [{ _id: mainId }, { coveredBy: mainId }] });

/** Safe to run twice, so an approval that was cut short can be finished. */
async function applyApproval(order: OrderDoc) {
  await Event.updateOne(
    { _id: order.eventId, paidAmount: { $lt: order.totalAfter } },
    { $set: { planId: order.planId, guestGallery: order.guestGallery, paidAmount: order.totalAfter } },
  );
  const covered = coversBoth(order.planId) ? inPackage(order.eventId) : { _id: order.eventId };
  await Event.updateMany({ ...covered, status: { $in: ["draft", "payment_submitted", "rejected"] } }, { $set: { status: "paid" } });
}

export async function reviewOrder(admin: UserDoc, orderId: string, input: z.output<typeof reviewSchema>) {
  if (admin.role !== "admin" || !idSchema.safeParse(orderId).success) throw notFoundError();
  const approve = input.decision === "approve";
  // Only one review can win, even with two admins at once.
  const order = await Order.findOneAndUpdate(
    { _id: orderId, status: "submitted" },
    { $set: { status: approve ? "approved" : "rejected", reason: approve ? undefined : input.reason, reviewedBy: admin._id, reviewedAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!order) {
    const existing = await Order.findById(orderId);
    if (!existing) throw notFoundError();
    if (existing.status === "approved" && approve) {
      await applyApproval(existing);
      return existing;
    }
    throw new AppError(409, `This payment was already ${existing.status}.`);
  }
  if (approve) await applyApproval(order);
  else await Event.updateMany({ ...inPackage(order.eventId), status: "payment_submitted" }, { $set: { status: "rejected" } });
  await Activity.create({ actorId: admin._id, actorName: admin.name, action: approve ? "Approved a payment" : "Rejected a payment", orderId: order._id });
  return order;
}
