import { userRoute } from "@/server/api";
import { seatEveryone } from "@/server/services/seating";

/** Seats everyone who has no table yet. */
export const POST = userRoute<{ id: string }>((_request, { user, params }) => seatEveryone(user, params.id));
