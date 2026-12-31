import { clientIp, publicRoute, readJson } from "@/server/api";
import { rateLimit } from "@/server/rate-limit";
import { signUpSchema } from "@/server/schemas";
import { signUp } from "@/server/services/accounts";
import { startSession } from "@/server/session";

export const POST = publicRoute(async (request) => {
  await rateLimit("sign-up", clientIp(request), 20, 60);
  const user = await signUp(await readJson(request, signUpSchema));
  await startSession(user);
});
