import { readJson, userRoute } from "@/server/api";
import { plannerKind, plannerSchemas } from "@/server/schemas";
import { addPlannerItem } from "@/server/services/planner";

export const POST = userRoute<{ id: string; kind: string }>(async (request, { user, params }) => {
  const kind = plannerKind(params.kind);
  await addPlannerItem(user, params.id, kind, await readJson(request, plannerSchemas[kind]));
});
