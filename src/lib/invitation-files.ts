import type { Draft } from "@/lib/draft";

/** The host's own photos, videos and music on the invitation. */
export type DraftFile = { id: string; kind: "image" | "video" };
export const MAX_GALLERY = 12;
export const MAX_MUSIC_BYTES = 10 * 1024 * 1024;
/** Our own tune, made by scripts/make-sample-music.mjs. */
export const MELODY = "melody";
export const MELODY_SRC = "/samples/music.m4a";

export const fileUrl = (id: string) => `/api/invitation-files/${id}`;
/** Every saved file that this version of the invitation shows. */
export const filesOf = (draft: Draft | undefined) => [draft?.cover, ...(draft?.gallery ?? []).map((file) => file.id), draft?.music === MELODY ? undefined : draft?.music].filter((id): id is string => Boolean(id));
