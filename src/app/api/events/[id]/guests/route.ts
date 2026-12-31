import { readJson, userRoute } from "@/server/api";
import { toCsv } from "@/lib/csv";
import { addGuestsSchema } from "@/server/schemas";
import { addGuests, guestRows } from "@/server/services/guests";
import { csvFile } from "@/server/files";

type Params = { id: string };
export const POST = userRoute<Params>(async (request, { user, params }) => addGuests(user, params.id, await readJson(request, addGuestsSchema)));

/** The guest list as a file for Excel. */
export const GET = userRoute<Params>(async (request, { user, params }) => {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  return csvFile(toCsv(await guestRows(user, params.id, `${protocol}://${host}`)), "guest-list.csv");
});
