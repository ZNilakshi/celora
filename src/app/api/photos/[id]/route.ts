import { publicRoute, readJson, userRoute } from "@/server/api";
import { AppError } from "@/server/errors";
import { mediaStatusSchema } from "@/server/schemas";
import { openMedia, readableMedia, readRange, removeMedia, setMediaStatus } from "@/server/services/gallery";
import { currentUser } from "@/server/session";

type Params = { id: string };
/** One photo or video, for the hosts or for a guest with a working private link. */
export const GET = publicRoute<Params>(async (request, { params }) => {
  const token = request.nextUrl.searchParams.get("guest");
  const media = await readableMedia(token ? null : await currentUser(), params.id, token);
  const range = readRange(request.headers.get("range"), media.size);
  if (range === null) throw new AppError(416, "That part of the file does not exist.");
  const headers: Record<string, string> = {
    "Content-Type": media.contentType, "Content-Length": String(range ? range.end - range.start + 1 : media.size),
    "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600", "Content-Disposition": request.nextUrl.searchParams.has("download") ? "attachment" : "inline",
  };
  if (range) headers["Content-Range"] = `bytes ${range.start}-${range.end}/${media.size}`;
  return new Response(openMedia(media, range), { status: range ? 206 : 200, headers });
});
export const PUT = userRoute<Params>(async (request, { user, params }) => setMediaStatus(user, params.id, (await readJson(request, mediaStatusSchema)).status));
export const DELETE = userRoute<Params>((_request, { user, params }) => removeMedia(user, params.id));
