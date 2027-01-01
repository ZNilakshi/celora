import "server-only";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { Zip, ZipPassThrough } from "fflate";
import mongoose, { type Types } from "mongoose";
import { MAX_IMAGE_BYTES, MAX_PER_GUEST, MAX_VIDEO_BYTES, type MediaStatus, type MediaView } from "@/lib/gallery";
import { AppError, notFoundError } from "@/server/errors";
import { Media, type EventDoc, type MediaDoc, type UserDoc } from "@/server/models";
import { idSchema } from "@/server/schemas";
import { accessEvent, packageEvents } from "@/server/services/access";
import { openGuestLink } from "@/server/services/guests";

/** Keeps the storage of one event, and its download file, to a safe size. */
const MAX_EVENT_BYTES = 2 * 1024 ** 3;
const bucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db!, { bucketName: "media" });

/** Trusts the file's own first bytes, not its name. */
export function mediaType(head: Buffer): { kind: "image" | "video"; contentType: string; extension: string } | null {
  if (head.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { kind: "image", contentType: "image/jpeg", extension: "jpg" };
  if (head.subarray(4, 8).toString("latin1") === "ftyp") {
    const brand = head.subarray(8, 12).toString("latin1");
    if (/^(hei|hev|mif1|msf1|avi[fs])/.test(brand)) return null; // photos the browser could not convert
    return brand === "qt  " ? { kind: "video", contentType: "video/quicktime", extension: "mov" } : { kind: "video", contentType: "video/mp4", extension: "mp4" };
  }
  if (head.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return { kind: "video", contentType: "video/webm", extension: "webm" };
  return null;
}
const extensionOf = (contentType: string) => ({ "image/jpeg": "jpg", "video/quicktime": "mov", "video/mp4": "mp4", "video/webm": "webm" })[contentType] ?? "bin";

const mediaView = (media: MediaDoc): MediaView => ({ id: media.id, kind: media.kind, guestName: media.guestName, status: media.status });

/** The gallery is bought once and covers every event of the package. */
export async function galleryOpen(event: EventDoc) {
  const [main] = await packageEvents(event);
  return main.guestGallery && (main.status === "paid" || main.status === "published");
}

export async function listMedia(user: UserDoc, eventId: string) {
  const event = await accessEvent(user, eventId);
  return (await Media.find({ eventId: event._id }).sort({ createdAt: -1 }).limit(1000)).map(mediaView);
}

/** What one guest sees: their own files, and what the hosts have approved. */
export async function mediaForGuest(eventId: string, guestId: string) {
  const files = await Media.find({ eventId, $or: [{ guestId }, { status: "approved" }] }).sort({ createdAt: -1 }).limit(200);
  return files.map((file) => ({ ...mediaView(file), mine: file.guestId.toString() === guestId }));
}

export type StoredFile = { fileId: Types.ObjectId; contentType: string; size: number };
type FileType<K> = { kind: K; contentType: string; extension: string };

/** Saves the file while it arrives, so a long video never fills the server's memory. Nothing stays when `record` fails. */
export async function storeFile<K extends string, R>(body: ReadableStream<Uint8Array> | null, name: string, { typeOf, wrong, limit = (kind) => (kind === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES) }: {
  typeOf: (head: Buffer) => FileType<K> | null; /** Said when the type is not allowed. */ wrong: string; limit?: (kind: K) => number;
}, record: (file: StoredFile & { kind: K }) => Promise<R>): Promise<R> {
  if (!body) throw new AppError(400, wrong);
  const reader = body.getReader();
  let head = Buffer.alloc(0);
  let ended = false;
  while (head.length < 12 && !ended) {
    const part = await reader.read();
    ended = part.done;
    if (part.value) head = Buffer.concat([head, part.value]);
  }
  const type = typeOf(head);
  if (!type) {
    await reader.cancel().catch(() => {});
    throw new AppError(400, wrong);
  }
  const most = limit(type.kind);
  let size = 0;
  const chunks = async function* () {
    let chunk: Uint8Array | undefined = head;
    while (chunk) {
      size += chunk.length;
      if (size > most) throw new AppError(413, `${{ image: "Photos", video: "Videos" }[type.kind as string] ?? "Songs"} can be up to ${most / 1024 / 1024} MB.`);
      yield chunk;
      chunk = ended ? undefined : (await reader.read()).value;
    }
  };
  const file = bucket().openUploadStream(`${name}.${type.extension}`);
  try {
    await pipeline(Readable.from(chunks()), file);
    return await record({ fileId: file.id, kind: type.kind, contentType: type.contentType, size });
  } catch (error) {
    await reader.cancel().catch(() => {});
    await file.abort().catch(() => {}); // removes the parts that were saved
    await dropFile(file.id);
    throw error;
  }
}
export const dropFile = (fileId: Types.ObjectId) => bucket().delete(fileId).catch(() => {});

export async function uploadMedia(token: string, eventId: string, body: ReadableStream<Uint8Array> | null) {
  const opened = await openGuestLink(token);
  const event = opened?.events.find((item) => item.id === eventId);
  if (!opened || !event || !(await galleryOpen(event))) throw notFoundError();
  const [mine, [stored]] = await Promise.all([
    Media.countDocuments({ guestId: opened.guest._id, eventId: event._id }),
    Media.aggregate<{ size: number }>([{ $match: { eventId: event._id } }, { $group: { _id: null, size: { $sum: "$size" } } }]),
  ]);
  if (mine >= MAX_PER_GUEST) throw new AppError(400, `You can share up to ${MAX_PER_GUEST} photos and videos.`);
  if ((stored?.size ?? 0) > MAX_EVENT_BYTES) throw new AppError(400, "This gallery is full.");
  await storeFile(body, event.id, { typeOf: mediaType, wrong: "Choose a JPG photo, or an MP4, MOV or WebM video." }, (file) => Media.create({ eventId: event._id, guestId: opened.guest._id, guestName: opened.guest.name, ...file }));
}

async function findMedia(id: string) {
  const media = idSchema.safeParse(id).success ? await Media.findById(id) : null;
  if (!media) throw notFoundError();
  return media;
}

/** For the hosts, or for a guest with a working link who may see this file. */
export async function readableMedia(user: UserDoc | null, id: string, token: string | null) {
  const media = await findMedia(id);
  if (token) {
    const opened = await openGuestLink(token);
    const invited = opened?.events.some((event) => event._id.equals(media.eventId));
    if (!opened || !invited || !(media.status === "approved" || media.guestId.equals(opened.guest._id))) throw notFoundError();
  } else {
    if (!user) throw new AppError(401, "Please sign in again.");
    await accessEvent(user, media.eventId.toString());
  }
  return media;
}

/** Phones ask for a video in parts. Returns null for a range that makes no sense. */
export function readRange(header: string | null, size: number): { start: number; end: number } | null | undefined {
  if (!header) return undefined;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return undefined;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start > end || start >= size ? null : { start, end };
}

export const openMedia = (media: StoredFile, range?: { start: number; end: number }) =>
  Readable.toWeb(bucket().openDownloadStream(media.fileId, range && { start: range.start, end: range.end + 1 })) as ReadableStream<Uint8Array>;

export async function setMediaStatus(user: UserDoc, id: string, status: MediaStatus) {
  const media = await readableMedia(user, id, null);
  media.status = status;
  await media.save();
}

export async function removeMedia(user: UserDoc, id: string) {
  const media = await readableMedia(user, id, null);
  await media.deleteOne();
  await dropFile(media.fileId);
}

/** One zip file with everything that is not hidden, made while it downloads. */
export async function zipMedia(user: UserDoc, eventId: string) {
  const event = await accessEvent(user, eventId);
  const files = await Media.find({ eventId: event._id, status: { $ne: "hidden" } }).sort({ createdAt: 1 });
  if (files.length === 0) throw new AppError(404, "There are no photos to download yet.");
  async function* parts() {
    let ready: Uint8Array[] = [];
    let failed: Error | null = null;
    const zip = new Zip((error, data) => { if (error) failed = error; else ready.push(data); });
    const flush = () => { if (failed) throw failed; const out = ready; ready = []; return out; };
    for (const [index, media] of files.entries()) {
      const name = media.guestName.replace(/[\\/:*?"<>|\p{Cc}]+/gu, " ").trim().slice(0, 60) || "Guest";
      const entry = new ZipPassThrough(`${String(index + 1).padStart(3, "0")} ${name}.${extensionOf(media.contentType)}`);
      zip.add(entry);
      for await (const chunk of bucket().openDownloadStream(media.fileId)) {
        entry.push(chunk);
        yield* flush();
      }
      entry.push(new Uint8Array(0), true);
      yield* flush();
    }
    zip.end();
    yield* flush();
  }
  return Readable.toWeb(Readable.from(parts())) as ReadableStream<Uint8Array>;
}
