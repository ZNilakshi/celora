import { readJson, userRoute } from "@/server/api";
import { addAreaSchema } from "@/server/schemas";
import { addArea } from "@/server/services/seating";

/** Adds a part of the hall, such as the dance floor. */
export const POST = userRoute<{ id: string }>(async (request, { user, params }) => addArea(user, params.id, await readJson(request, addAreaSchema)));
