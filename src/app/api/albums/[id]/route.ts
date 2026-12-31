import { readJson, userRoute } from "@/server/api";
import { rateLimit } from "@/server/rate-limit";
import { albumMessageSchema } from "@/server/schemas";
import { writeToTeam } from "@/server/services/albums";

/** A message from the customer to the team. */
export const POST = userRoute<{ id: string }>(async (request, { user, params }) => {
  const { text } = await readJson(request, albumMessageSchema);
  await rateLimit("album-message", user.id, 30, 60);
  await writeToTeam(user, params.id, text);
});
