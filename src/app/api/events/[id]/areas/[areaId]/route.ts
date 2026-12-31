import { readJson, userRoute } from "@/server/api";
import { areaSchema } from "@/server/schemas";
import { editArea, removeArea } from "@/server/services/seating";

type Params = { id: string; areaId: string };
export const PUT = userRoute<Params>(async (request, { user, params }) => editArea(user, params.id, params.areaId, await readJson(request, areaSchema)));
export const DELETE = userRoute<Params>((_request, { user, params }) => removeArea(user, params.id, params.areaId));
