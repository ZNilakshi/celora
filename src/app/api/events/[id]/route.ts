import { readJson, userRoute } from "@/server/api";
import { draftSchema } from "@/server/schemas";
import { deleteEvent, saveDraft } from "@/server/services/events";

type Params = { id: string };

export const PUT = userRoute<Params>(async (request, { user, params }) => {
  await saveDraft(user, params.id, await readJson(request, draftSchema));
});

export const DELETE = userRoute<Params>(async (_request, { user, params }) => {
  await deleteEvent(user, params.id);
});
