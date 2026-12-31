import { publicRoute } from "@/server/api";
import { endSession } from "@/server/session";

export const POST = publicRoute(async () => {
  await endSession();
});
