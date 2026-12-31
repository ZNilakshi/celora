import { adminRoute, readJson } from "@/server/api";
import { AppError } from "@/server/errors";
import { designSettingsSchema, designUpdateSchema } from "@/server/schemas";
import { saveDesignSettings, sendDesignUpdate } from "@/server/services/designs";
import { MAX_RECEIPT_BYTES } from "@/server/services/orders";

type Params = { id: string };
export const PUT = adminRoute<Params>(async (request, { user, params }) => saveDesignSettings(user, params.id, await readJson(request, designSettingsSchema)));

export const POST = adminRoute<Params>(async (request, { user, params }) => {
  const size = Number(request.headers.get("content-length"));
  if (!size || size > MAX_RECEIPT_BYTES + 20_000) throw new AppError(413, "The picture must be 5 MB or smaller.");
  const form = await request.formData();
  const file = form.get("picture");
  const input = designUpdateSchema.parse({ stage: form.get("stage"), text: form.get("text") });
  await sendDesignUpdate(user, params.id, input, file instanceof File && file.size > 0 ? Buffer.from(await file.arrayBuffer()) : undefined);
});
