import { readJson, userRoute } from "@/server/api";
import { secondSchema } from "@/server/schemas";
import { addSecond } from "@/server/services/events";

/** Adds the homecoming (or wedding) that shares this invitation's payment. */
export const POST = userRoute<{ id: string }>(async (request, { user, params }) => {
  await addSecond(user, params.id, await readJson(request, secondSchema));
});
