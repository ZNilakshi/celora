import { userRoute } from "@/server/api";
import { AppError } from "@/server/errors";
import { rateLimit } from "@/server/rate-limit";
import { designReplySchema } from "@/server/schemas";
import { replyToDesign } from "@/server/services/designs";
import { MAX_RECEIPT_BYTES } from "@/server/services/orders";

/** The customer approves the design, asks for changes, or sends a message with or without a picture. */
export const POST = userRoute<{ id: string }>(async (request, { user, params }) => {
  const size = Number(request.headers.get("content-length"));
  if (!size || size > MAX_RECEIPT_BYTES + 20_000) throw new AppError(413, "The picture must be 5 MB or smaller.");
  await rateLimit("design-reply", user.id, 30, 60);
  const form = await request.formData();
  const file = form.get("picture");
  const picture = file instanceof File && file.size > 0 ? Buffer.from(await file.arrayBuffer()) : undefined;
  const input = designReplySchema.parse({ action: form.get("action"), text: String(form.get("text") ?? "").trim() || (picture ? "Sent a picture" : "") });
  await replyToDesign(user, params.id, input, picture);
});
