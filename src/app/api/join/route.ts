import { readJson, userRoute } from "@/server/api";
import { rateLimit } from "@/server/rate-limit";
import { joinSchema } from "@/server/schemas";
import { joinAsMember } from "@/server/services/members";

export const POST = userRoute(async (request, { user }) => {
  await rateLimit("join", user.id, 20, 60);
  await joinAsMember(user, (await readJson(request, joinSchema)).token);
});
