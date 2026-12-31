export type MediaStatus = "pending" | "approved" | "hidden";
export type MediaView = { id: string; kind: "image" | "video"; guestName: string; status: MediaStatus };
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 40 * 1024 * 1024;
export const MAX_PER_GUEST = 20;
