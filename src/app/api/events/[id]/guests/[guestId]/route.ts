import { readJson, userRoute } from "@/server/api";
import { guestActionSchema, guestSchema } from "@/server/schemas";
import { editGuest, guestAction, removeGuest } from "@/server/services/guests";

type Params = { id: string; guestId: string };
export const PUT = userRoute<Params>(async (request, { user, params }) => editGuest(user, params.id, params.guestId, await readJson(request, guestSchema)));
export const POST = userRoute<Params>(async (request, { user, params }) => guestAction(user, params.id, params.guestId, await readJson(request, guestActionSchema)));
export const DELETE = userRoute<Params>((_request, { user, params }) => removeGuest(user, params.id, params.guestId));
