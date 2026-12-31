import { clientIp, publicRoute, readJson } from "@/server/api";
import { rateLimit } from "@/server/rate-limit";
import { resetSchema } from "@/server/schemas";
import { finishReset } from "@/server/services/accounts";

export const POST = publicRoute(async (request) => {
  await rateLimit("reset", clientIp(request), 20, 60);
  await finishReset(await readJson(request, resetSchema));
});
