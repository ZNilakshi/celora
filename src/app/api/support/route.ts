import { readJson, userRoute } from "@/server/api";
import { rateLimit } from "@/server/rate-limit";
import { supportSchema } from "@/server/schemas";
import { sendSupport } from "@/server/services/support";

export const POST = userRoute(async (request, { user }) => {
  const input = await readJson(request, supportSchema);
  await rateLimit("support", user.id, 10, 60);
  await sendSupport(user, input);
});
