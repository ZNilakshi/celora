import { readJson, userRoute } from "@/server/api";
import { rateLimit } from "@/server/rate-limit";
import { albumRequestSchema } from "@/server/schemas";
import { requestAlbum } from "@/server/services/albums";

export const POST = userRoute(async (request, { user }) => {
  const input = await readJson(request, albumRequestSchema);
  await rateLimit("album-request", user.id, 10, 60);
  return requestAlbum(user, input);
});
