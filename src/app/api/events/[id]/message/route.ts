import { readJson, userRoute } from "@/server/api";
import { guestMessageSchema } from "@/server/schemas";
import { saveGuestMessage } from "@/server/services/guests";

export const PUT = userRoute<{ id: string }>(async (request, { user, params }) => saveGuestMessage(user, params.id, await readJson(request, guestMessageSchema)));
