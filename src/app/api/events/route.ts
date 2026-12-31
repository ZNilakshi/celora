import { readJson, userRoute } from "@/server/api";
import { createEventSchema } from "@/server/schemas";
import { createEvent } from "@/server/services/events";

export const POST = userRoute(async (request, { user }) => {
  const { draft, planId } = await readJson(request, createEventSchema);
  const event = await createEvent(user, draft, planId);
  return { id: event.id };
});
