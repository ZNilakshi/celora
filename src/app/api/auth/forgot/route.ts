import { after } from "next/server";
import { clientIp, publicRoute, readJson } from "@/server/api";
import { appUrl, canSendEmail, sendEmail } from "@/server/email";
import { AppError } from "@/server/errors";
import { rateLimit } from "@/server/rate-limit";
import { forgotSchema } from "@/server/schemas";
import { startReset } from "@/server/services/accounts";

export const POST = publicRoute(async (request) => {
  if (!canSendEmail()) throw new AppError(503, "Password reset emails are not set up yet. Please contact us.");
  const { email } = await readJson(request, forgotSchema);
  await rateLimit("forgot-ip", clientIp(request), 20, 60);
  await rateLimit("forgot-email", email, 5, 60);
  // Done after answering, so the reply is the same whether or not the account exists.
  after(async () => {
    const reset = await startReset(email);
    if (reset) await sendEmail(email, "Reset your WedVibe password", `Hello ${reset.user.name},\n\nOpen this link to choose a new password. It works once, for one hour:\n${appUrl()}/reset#${reset.token}\n\nIf you did not ask for this, ignore this email.`);
  });
});
