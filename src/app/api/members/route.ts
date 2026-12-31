import { readJson, userRoute } from "@/server/api";
import { memberSchema } from "@/server/schemas";
import { inviteMember } from "@/server/services/members";

export const POST = userRoute(async (request, { user }) => inviteMember(user, (await readJson(request, memberSchema)).name));
