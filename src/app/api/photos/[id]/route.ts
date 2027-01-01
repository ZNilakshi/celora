import { publicRoute, readJson, userRoute } from "@/server/api";
import { mediaResponse } from "@/server/media-response";
import { mediaStatusSchema } from "@/server/schemas";
import { readableMedia, removeMedia, setMediaStatus } from "@/server/services/gallery";
import { currentUser } from "@/server/session";

type Params = { id: string };
/** One photo or video, for the hosts or for a guest with a working private link. */
export const GET = publicRoute<Params>(async (request, { params }) => {
  const token = request.nextUrl.searchParams.get("guest");
  const media = await readableMedia(token ? null : await currentUser(), params.id, token);
  return mediaResponse(request, media);
});
export const PUT = userRoute<Params>(async (request, { user, params }) => setMediaStatus(user, params.id, (await readJson(request, mediaStatusSchema)).status));
export const DELETE = userRoute<Params>((_request, { user, params }) => removeMedia(user, params.id));
