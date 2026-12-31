import { publicRoute } from "@/server/api";
import { rateLimit } from "@/server/rate-limit";
import { uploadMedia } from "@/server/services/gallery";

/** The body is the photo or video itself. */
export const POST = publicRoute<{ token: string }>(async (request, { params }) => {
  await rateLimit("guest-photo", params.token.slice(0, 60), 40, 60);
  await uploadMedia(params.token, request.nextUrl.searchParams.get("event") ?? "", request.body);
});
