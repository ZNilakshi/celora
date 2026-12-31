import { userRoute } from "@/server/api";
import { findPicture } from "@/server/services/designs";

/** A progress picture, for its customer and admins only. */
export const GET = userRoute<{ id: string }>(async (_request, { user, params }) => {
  const picture = await findPicture(user, params.id);
  return new Response(new Uint8Array(picture.data), { headers: { "Content-Type": picture.contentType, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" } });
});
