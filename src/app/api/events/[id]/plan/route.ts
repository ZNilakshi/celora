import { readJson, userRoute } from "@/server/api";
import { planSchema } from "@/server/schemas";
import { choosePlan } from "@/server/services/orders";

/** Remembers the plan the customer wants, before they pay. */
export const PUT = userRoute<{ id: string }>(async (request, { user, params }) => choosePlan(user, params.id, (await readJson(request, planSchema)).planId));
