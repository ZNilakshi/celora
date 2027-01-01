import { publicRoute } from "@/server/api";
import { mediaResponse } from "@/server/media-response";
import { readableInvitationFile } from "@/server/services/invitation-files";
import { currentUser } from "@/server/session";

/** One photo, video or song on an invitation. */
export const GET = publicRoute<{ id: string }>(async (request, { params }) => mediaResponse(request, await readableInvitationFile(await currentUser(), params.id)));
