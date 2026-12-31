import { readJson, userRoute } from "@/server/api";
import { plannerKind, plannerSchemas } from "@/server/schemas";
import { editPlannerItem, removePlannerItem } from "@/server/services/planner";

type Params = { id: string; kind: string; itemId: string };
export const PUT = userRoute<Params>(async (request, { user, params }) => {
  const kind = plannerKind(params.kind);
  await editPlannerItem(user, params.id, kind, params.itemId, await readJson(request, plannerSchemas[kind]));
});
export const DELETE = userRoute<Params>((_request, { user, params }) => removePlannerItem(user, params.id, plannerKind(params.kind), params.itemId));
