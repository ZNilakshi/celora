import { publicRoute, readJson } from "@/server/api";
import { rateLimit } from "@/server/rate-limit";
import { guestReplySchema } from "@/server/schemas";
import { replyFromLink } from "@/server/services/guests";

/** A guest's reply. The private link is their key, so there is no sign-in. */
export const POST = publicRoute<{ token: string }>(async (request, { params }) => {
  await rateLimit("guest-reply", params.token.slice(0, 60), 20, 60);
  const { eventId, ...reply } = await readJson(request, guestReplySchema);
  await replyFromLink(params.token, eventId, reply);
});
