import { readJson, userRoute } from "@/server/api";
import { seatSchema, undoSeatingSchema } from "@/server/schemas";
import { seatGuest, undoSeating } from "@/server/services/seating";

type Params = { id: string };
/** Seats a guest at a table or on a chair, or takes them off it. */
export const POST = userRoute<Params>(async (request, { user, params }) => seatGuest(user, params.id, await readJson(request, seatSchema)));
/** Puts back the last change. */
export const PUT = userRoute<Params>(async (request, { user, params }) => undoSeating(user, params.id, await readJson(request, undoSeatingSchema, 500_000)));
