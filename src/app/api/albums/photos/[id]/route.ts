import { publicRoute, userRoute } from "@/server/api";
import { readAlbumPhoto, removeAlbumPhoto } from "@/server/services/albums";
import { currentUser } from "@/server/session";

type Params = { id: string };
/** A photo, for its customer and admins, or for everyone when the website is live. */
export const GET = publicRoute<Params>(async (request, { params }) => {
  const data = await readAlbumPhoto(await currentUser(), params.id, request.nextUrl.searchParams.has("small"));
  return new Response(new Uint8Array(data), { headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600" } });
});
export const DELETE = userRoute<Params>((_request, { user, params }) => removeAlbumPhoto(user, params.id));
