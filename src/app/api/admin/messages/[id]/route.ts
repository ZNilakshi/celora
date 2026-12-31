import { z } from "zod";
import { adminRoute, readJson } from "@/server/api";
import { handleSupport } from "@/server/services/support";

export const PUT = adminRoute<{ id: string }>(async (request, { user, params }) => handleSupport(user, params.id, (await readJson(request, z.object({ handled: z.boolean() }))).handled));
