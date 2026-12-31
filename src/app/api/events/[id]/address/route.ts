import { readJson, userRoute } from "@/server/api";
import { rateLimit } from "@/server/rate-limit";
import { addressSchema } from "@/server/schemas";
import { changeAddress, checkAddress } from "@/server/services/addresses";

type Params = { id: string };
/** Asks if a name is free, without taking it. */
export const POST = userRoute<Params>(async (request, { user, params }) => {
  await rateLimit("address", user.id, 150, 10);
  return checkAddress(user, params.id, (await readJson(request, addressSchema)).address);
});
export const PUT = userRoute<Params>(async (request, { user, params }) => changeAddress(user, params.id, (await readJson(request, addressSchema)).address));
