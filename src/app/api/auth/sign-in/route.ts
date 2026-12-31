import { clientIp, publicRoute, readJson } from "@/server/api";
import { rateLimit } from "@/server/rate-limit";
import { signInSchema } from "@/server/schemas";
import { signIn } from "@/server/services/accounts";
import { startSession } from "@/server/session";

export const POST = publicRoute(async (request) => {
  const input = await readJson(request, signInSchema);
  await rateLimit("sign-in-ip", clientIp(request), 50, 15);
  await rateLimit("sign-in-email", input.email, 10, 15);
  const user = await signIn(input);
  await startSession(user);
  return { role: user.role };
});
