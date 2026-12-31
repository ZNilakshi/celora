import { userRoute } from "@/server/api";
import { AppError } from "@/server/errors";
import { rateLimit } from "@/server/rate-limit";
import { addAlbumPhoto } from "@/server/services/albums";
import { MAX_RECEIPT_BYTES } from "@/server/services/orders";

/** One photo at a time, in full size and in a small size. */
export const POST = userRoute<{ id: string }>(async (request, { user, params }) => {
  const size = Number(request.headers.get("content-length"));
  if (!size || size > MAX_RECEIPT_BYTES + 700_000) throw new AppError(413, "The photo must be 5 MB or smaller.");
  await rateLimit("album-photo", user.id, 200, 60);
  const form = await request.formData();
  const [photo, small] = [form.get("photo"), form.get("small")];
  if (!(photo instanceof File) || !(small instanceof File)) throw new AppError(400, "Choose a photo.");
  await addAlbumPhoto(user, params.id, Buffer.from(await photo.arrayBuffer()), Buffer.from(await small.arrayBuffer()));
});
