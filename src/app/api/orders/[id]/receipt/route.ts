import { userRoute } from "@/server/api";
import { findReceipt } from "@/server/services/orders";

/** The bank slip, for its owner and admins only. */
export const GET = userRoute<{ id: string }>(async (_request, { user, params }) => {
  const receipt = await findReceipt(user, params.id);
  const extension = receipt.contentType.split("/")[1];
  return new Response(new Uint8Array(receipt.data), {
    headers: {
      "Content-Type": receipt.contentType,
      "Content-Disposition": `inline; filename="bank-slip-${params.id}.${extension}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
});
