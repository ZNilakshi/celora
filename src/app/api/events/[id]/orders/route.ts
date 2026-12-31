import { userRoute } from "@/server/api";
import { AppError } from "@/server/errors";
import { rateLimit } from "@/server/rate-limit";
import { orderSchema } from "@/server/schemas";
import { MAX_RECEIPT_BYTES, submitPayment } from "@/server/services/orders";

export const POST = userRoute<{ id: string }>(async (request, { user, params }) => {
  const size = Number(request.headers.get("content-length"));
  if (!size || size > MAX_RECEIPT_BYTES + 20_000) throw new AppError(413, "The bank slip must be 5 MB or smaller.");
  await rateLimit("orders", user.id, 20, 60);
  const form = await request.formData();
  const file = form.get("receipt");
  if (!(file instanceof File) || file.size === 0) throw new AppError(400, "Choose a photo or PDF of your bank slip.");
  const input = orderSchema.parse({
    planId: form.get("planId"), guestGallery: form.get("guestGallery"),
    expectedAmount: form.get("expectedAmount"), reference: form.get("reference") ?? "",
  });
  const order = await submitPayment(user, params.id, input, Buffer.from(await file.arrayBuffer()));
  return { id: order.id };
});
