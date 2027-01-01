import { userRoute } from "@/server/api";
import { rateLimit } from "@/server/rate-limit";
import { addInvitationFile } from "@/server/services/invitation-files";

/** The body is the photo, video or song itself. */
export const POST = userRoute<{ id: string }>(async (request, { user, params }) => {
  await rateLimit("invitation-file", user.id, 100, 60);
  return addInvitationFile(user, params.id, request.nextUrl.searchParams.get("use") === "music" ? "music" : "picture", request.body);
});
