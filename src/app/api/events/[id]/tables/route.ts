import { toCsv } from "@/lib/csv";
import { readJson, userRoute } from "@/server/api";
import { csvFile } from "@/server/files";
import { addTablesSchema, seatingSchema } from "@/server/schemas";
import { addTables, publishSeating, seatingRows } from "@/server/services/seating";

type Params = { id: string };
export const POST = userRoute<Params>(async (request, { user, params }) => addTables(user, params.id, await readJson(request, addTablesSchema)));
export const PUT = userRoute<Params>(async (request, { user, params }) => publishSeating(user, params.id, (await readJson(request, seatingSchema)).published));
export const GET = userRoute<Params>(async (_request, { user, params }) => csvFile(toCsv(await seatingRows(user, params.id)), "tables.csv"));
