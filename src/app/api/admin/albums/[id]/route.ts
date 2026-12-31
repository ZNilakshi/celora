import { adminRoute, readJson } from "@/server/api";
import { albumUpdateSchema } from "@/server/schemas";
import { updateAlbum, zipAlbum } from "@/server/services/albums";

type Params = { id: string };
export const POST = adminRoute<Params>(async (request, { user, params }) => updateAlbum(user, params.id, await readJson(request, albumUpdateSchema)));

/** Every photo in one zip file. */
export const GET = adminRoute<Params>(async (_request, { user, params }) => new Response(await zipAlbum(user, params.id), {
  headers: { "Content-Type": "application/zip", "Content-Disposition": 'attachment; filename="album-photos.zip"', "Cache-Control": "private, no-store" },
}));
