import { clientIp, publicRoute, readJson } from "@/server/api";
import { AppError } from "@/server/errors";
import { rateLimit } from "@/server/rate-limit";
import { designRequestSchema } from "@/server/schemas";
import { startBothDesigns, startDesign } from "@/server/services/designs";
import { sendDesignRequest } from "@/server/services/support";
import { currentUser } from "@/server/session";

/** Open to visitors too, so couples can ask before they make an account. */
export const POST = publicRoute(async (request) => {
  const input = await readJson(request, designRequestSchema);
  await rateLimit("design-request", clientIp(request), 20, 60);
  await rateLimit("design-request-phone", input.phone, 5, 60);
  const user = await currentUser();
  if (input.eventId) {
    if (!user) throw new AppError(401, "Please sign in again.");
    // First, because it checks the dates and venues.
    if (input.wedding || input.homecoming) await startBothDesigns(user, input.eventId, input);
    else await startDesign(user, input.eventId, input.idea ?? "");
  }
  await sendDesignRequest(user, input);
});
