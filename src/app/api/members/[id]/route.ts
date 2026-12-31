import { userRoute } from "@/server/api";
import { removeMember } from "@/server/services/members";

export const DELETE = userRoute<{ id: string }>((_request, { user, params }) => removeMember(user, params.id));
