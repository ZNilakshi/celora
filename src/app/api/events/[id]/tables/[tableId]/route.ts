import { readJson, userRoute } from "@/server/api";
import { tableSchema } from "@/server/schemas";
import { editTable, removeTable } from "@/server/services/seating";

type Params = { id: string; tableId: string };
export const PUT = userRoute<Params>(async (request, { user, params }) => editTable(user, params.id, params.tableId, await readJson(request, tableSchema)));
export const DELETE = userRoute<Params>((_request, { user, params }) => removeTable(user, params.id, params.tableId));
