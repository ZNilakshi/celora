import { readJson, userRoute } from "@/server/api";
import { hallSchema } from "@/server/schemas";
import { arrangeHall } from "@/server/services/seating";

/** Puts the hall in one of the ready arrangements. */
export const POST = userRoute<{ id: string }>(async (request, { user, params }) => arrangeHall(user, params.id, await readJson(request, hallSchema)));
