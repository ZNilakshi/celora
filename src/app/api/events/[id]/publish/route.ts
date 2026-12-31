import { userRoute } from "@/server/api";
import { publishPackage } from "@/server/services/events";

export const POST = userRoute<{ id: string }>((_request, { user, params }) => publishPackage(user, params.id));
