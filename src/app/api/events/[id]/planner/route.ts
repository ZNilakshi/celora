import { readJson, userRoute } from "@/server/api";
import { plannerSettingsSchema } from "@/server/schemas";
import { savePlannerSettings } from "@/server/services/planner";

export const PUT = userRoute<{ id: string }>(async (request, { user, params }) => savePlannerSettings(user, params.id, await readJson(request, plannerSettingsSchema)));
