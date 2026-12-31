import { userRoute } from "@/server/api";
import { User } from "@/server/models";

/** Remembers that the tour was finished or skipped. */
export const POST = userRoute(async (_request, { user }) => {
  await User.updateOne({ _id: user._id }, { $set: { tourSeen: true } });
});
