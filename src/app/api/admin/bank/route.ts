import { adminRoute, readJson } from "@/server/api";
import { bankSchema } from "@/server/schemas";
import { saveBankDetails } from "@/server/services/settings";

export const PUT = adminRoute(async (request, { user }) => {
  await saveBankDetails(user, await readJson(request, bankSchema));
});
