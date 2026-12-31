import "server-only";
import type { z } from "zod";
import { fullPlanName, PLANS } from "@/config/plans";
import { notFoundError } from "@/server/errors";
import { Support, User, type UserDoc } from "@/server/models";
import { idSchema, type designRequestSchema, type supportSchema } from "@/server/schemas";

export async function sendSupport(user: UserDoc, input: z.output<typeof supportSchema>) {
  await Support.create({ ...input, userId: user._id });
}

/** An idea for a custom design. It joins the same list as the help messages. */
export async function sendDesignRequest(user: UserDoc | null, { planId, name, phone, idea, couple, wedding, homecoming }: z.output<typeof designRequestSchema>) {
  const parts = ([["Wedding", wedding], ["Homecoming", homecoming]] as const).flatMap(([label, part]) => part
    ? [`${label}: ${[part.date, part.date && part.time, part.venueName, part.venueAddress].filter(Boolean).join(", ") || "date and venue not decided"}\n${part.idea}`] : []);
  const text = [couple && `Couple: ${couple}`, ...parts, idea].filter(Boolean).join("\n\n");
  await Support.create({ userId: user?._id, name, phone, topic: `${fullPlanName(PLANS.find((plan) => plan.id === planId)!)} design idea`, text });
}

export async function mySupport(user: UserDoc) {
  return (await Support.find({ userId: user._id }).sort({ createdAt: -1 }).limit(10)).map((m) => ({ id: m.id as string, topic: m.topic, text: m.text, handled: m.handled, at: m.createdAt.toISOString() }));
}

export async function adminSupport(admin: UserDoc) {
  if (admin.role !== "admin") throw notFoundError();
  const messages = await Support.find().sort({ handled: 1, createdAt: -1 }).limit(200);
  const users = await User.find({ _id: { $in: messages.flatMap((m) => m.userId ?? []) } });
  return messages.map((m) => {
    const user = m.userId && users.find((u) => u._id.equals(m.userId!));
    return { id: m.id as string, topic: m.topic, text: m.text, handled: m.handled, at: m.createdAt.toISOString(), name: m.name ?? user?.name ?? "Deleted account", email: user?.email ?? "", phone: m.phone ?? user?.phone ?? "" };
  });
}

export async function handleSupport(admin: UserDoc, id: string, handled: boolean) {
  if (admin.role !== "admin") throw notFoundError();
  const found = idSchema.safeParse(id).success && (await Support.findByIdAndUpdate(id, { $set: { handled } }));
  if (!found) throw notFoundError();
}
