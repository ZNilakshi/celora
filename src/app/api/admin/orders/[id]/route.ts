import { after } from "next/server";
import { adminRoute, readJson } from "@/server/api";
import { appUrl, sendEmail } from "@/server/email";
import { User } from "@/server/models";
import { reviewSchema } from "@/server/schemas";
import { reviewOrder } from "@/server/services/orders";

export const POST = adminRoute<{ id: string }>(async (request, { user, params }) => {
  const order = await reviewOrder(user, params.id, await readJson(request, reviewSchema));
  after(async () => {
    const customer = await User.findById(order.ownerId);
    if (!customer) return;
    if (order.status === "approved") {
      await sendEmail(customer.email, "Your WedVibe payment is approved", `Hello ${customer.name},\n\nThank you. Your payment is approved and you can publish your invitation now:\n${appUrl()}/app`);
    } else {
      await sendEmail(customer.email, "Please check your WedVibe payment", `Hello ${customer.name},\n\nWe could not accept your bank slip.\nReason: ${order.reason}\n\nYou can send it again here:\n${appUrl()}/app`);
    }
  });
});
