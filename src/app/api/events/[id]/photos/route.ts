import { userRoute } from "@/server/api";
import { zipMedia } from "@/server/services/gallery";

/** Every photo and video in one zip file. */
export const GET = userRoute<{ id: string }>(async (_request, { user, params }) => new Response(await zipMedia(user, params.id), {
  headers: { "Content-Type": "application/zip", "Content-Disposition": 'attachment; filename="guest-photos.zip"', "Cache-Control": "private, no-store" },
}));
