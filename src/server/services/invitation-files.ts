import "server-only";
import type { Draft } from "@/lib/draft";
import { filesOf, MAX_MUSIC_BYTES } from "@/lib/invitation-files";
import { AppError, notFoundError } from "@/server/errors";
import { Event, InvitationFile, type EventDoc, type UserDoc } from "@/server/models";
import { idSchema } from "@/server/schemas";
import { ownEvent } from "@/server/services/events";
import { dropFile, mediaType, storeFile } from "@/server/services/gallery";

const MAX_FILES = 60;

/** Trusts the file's own first bytes, not its name. */
export function musicType(head: Buffer) {
  if (head.subarray(0, 3).toString("latin1") === "ID3" || (head[0] === 0xff && (head[1] & 0xe6) === 0xe2)) return { kind: "audio" as const, contentType: "audio/mpeg", extension: "mp3" };
  if (head.subarray(4, 8).toString("latin1") === "ftyp") return { kind: "audio" as const, contentType: "audio/mp4", extension: "m4a" };
  return null;
}

/** Removes uploads that neither the draft nor the live invitation shows. New ones may still wait to be saved. */
async function tidy(event: EventDoc) {
  const used = new Set([...filesOf(event.draft), ...filesOf(event.published)]);
  const old = await InvitationFile.find({ eventId: event._id, createdAt: { $lt: new Date(Date.now() - 3_600_000) } });
  await Promise.all(old.filter((file) => !used.has(file.id)).map(async (file) => { await file.deleteOne(); await dropFile(file.fileId); }));
}

/** A photo, video or song of the host. The draft then keeps its id. */
export async function addInvitationFile(user: UserDoc, eventId: string, use: "picture" | "music", body: ReadableStream<Uint8Array> | null) {
  const event = await ownEvent(user, eventId);
  await tidy(event);
  if ((await InvitationFile.countDocuments({ eventId: event._id })) >= MAX_FILES) throw new AppError(400, "You have added many files. Please try again in an hour.");
  const saved = await storeFile(body, event.id, use === "music"
    ? { typeOf: musicType, limit: () => MAX_MUSIC_BYTES, wrong: "Choose an MP3 or M4A song." }
    : { typeOf: mediaType, wrong: "Choose a JPG photo, or an MP4, MOV or WebM video." },
  (file) => InvitationFile.create({ eventId: event._id, ...file }));
  return { id: saved.id as string, kind: saved.kind };
}

/** Everyone may see what a live invitation shows. Before that, only its owner and our team. */
export async function readableInvitationFile(user: UserDoc | null, id: string) {
  const file = idSchema.safeParse(id).success ? await InvitationFile.findById(id) : null;
  const event = file && await Event.findById(file.eventId);
  if (!file || !event) throw notFoundError();
  const live = event.status === "published" && filesOf(event.published).includes(file.id);
  if (!live && !(user && (user.role === "admin" || event.ownerId.equals(user._id)))) throw notFoundError();
  return file;
}

/** The draft may only show files of this invitation. */
export async function checkFiles(event: EventDoc, draft: Draft) {
  const ids = [...new Set(filesOf(draft))];
  if (ids.length && (await InvitationFile.countDocuments({ _id: { $in: ids }, eventId: event._id })) !== ids.length) throw new AppError(400, "A photo or song is missing. Add it again.");
}
