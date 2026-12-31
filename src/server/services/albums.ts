import "server-only";
import { Readable } from "node:stream";
import { Zip, ZipPassThrough } from "fflate";
import type { z } from "zod";
import { ALBUM_PACKAGES } from "@/config/plans";
import { ALBUM_SAMPLES, albumTitle, type AlbumStage, type AlbumView } from "@/lib/albums";
import { photoWords } from "@/generated/photo-words";
import { addressProblem, toAddress } from "@/lib/address";
import { photoCode, type SitePhoto } from "@/lib/photo-site";
import { AppError, notFoundError } from "@/server/errors";
import { Album, AlbumPhoto, User, type AlbumDoc, type UserDoc } from "@/server/models";
import { idSchema, type albumRequestSchema, type albumUpdateSchema } from "@/server/schemas";
import { MAX_RECEIPT_BYTES, receiptType } from "@/server/services/orders";

const MAX_UPDATES = 200;
const TAKEN = "Another photo website already has this address.";
const MAX_SMALL_BYTES = 600 * 1024;
const packageOf = (album: AlbumDoc) => ALBUM_PACKAGES.find((item) => item.id === album.packageId) ?? ALBUM_PACKAGES[0];
const waits = (album: AlbumDoc) => album.stage === "new" || album.updates.at(-1)?.by === "customer";

async function albumView(album: AlbumDoc): Promise<AlbumView> {
  const { photos, price } = packageOf(album);
  const added = await AlbumPhoto.find({ albumId: album._id }).select("_id").sort({ _id: 1 });
  return {
    id: album.id, title: `${albumTitle(album.kind)} website`, stage: album.stage, maxPhotos: photos, phone: album.phone, websiteUrl: album.slug ? `/photos/${album.slug}` : album.websiteUrl,
    price: ALBUM_SAMPLES.find((sample) => sample.slug === album.kind)?.priced ? price : undefined, photos: added.map((photo) => photo.id as string),
    updates: album.updates.map((u) => ({ id: u._id.toString(), by: u.by, text: u.text, at: u.at.toISOString() })).reverse(),
  };
}

const addUpdate = (album: AlbumDoc, by: "team" | "customer", text: string, set: { stage?: AlbumStage; websiteUrl?: string; slug?: string } = {}) =>
  Album.updateOne({ _id: album._id }, { $push: { updates: { $each: [{ by, text, at: new Date() }], $slice: -MAX_UPDATES } }, ...(Object.keys(set).length && { $set: set }) });

/** The customer asks for a photo website. The team contacts them about the details and the payment. */
export async function requestAlbum(user: UserDoc, { kind, packageId, phone, theme }: z.output<typeof albumRequestSchema>) {
  if (user.role === "admin") throw new AppError(403, "You are signed in as an admin. Use a customer account to ask for a website.");
  const album = await Album.create({ ownerId: user._id, kind, packageId, phone, stage: "new", photoCount: 0, updates: [{ by: "customer", text: theme, at: new Date() }] });
  return { id: album.id as string };
}

async function ownAlbum(user: UserDoc, id: string) {
  const album = idSchema.safeParse(id).success ? await Album.findOne({ _id: id, ownerId: user._id }) : null;
  if (!album) throw notFoundError();
  return album;
}
export const myAlbum = async (user: UserDoc, id: string) => albumView(await ownAlbum(user, id));
export async function myAlbums(user: UserDoc) {
  return (await Album.find({ ownerId: user._id }).sort({ createdAt: -1 })).map((album) => ({
    id: album.id as string, title: `${albumTitle(album.kind)} website`, stage: album.stage, photos: album.photoCount, maxPhotos: packageOf(album).photos, hasNews: album.updates.at(-1)?.by === "team",
  }));
}
export const writeToTeam = async (user: UserDoc, id: string, text: string) => void (await addUpdate(await ownAlbum(user, id), "customer", text));

/** `small` is the same photo for lists, so a page with 50 photos stays light. */
export async function addAlbumPhoto(user: UserDoc, id: string, data: Buffer, small: Buffer) {
  const album = await ownAlbum(user, id);
  if ([data, small].some((file) => receiptType(file) !== "image/jpeg")) throw new AppError(400, "This photo could not be read. Try a JPG photo.");
  if (data.length > MAX_RECEIPT_BYTES || small.length > MAX_SMALL_BYTES) throw new AppError(413, "The photo must be 5 MB or smaller.");
  const { photos } = packageOf(album);
  // Counted in one step, so photos sent at the same time cannot pass the limit.
  const place = await Album.updateOne({ _id: album._id, stage: { $ne: "published" }, photoCount: { $lt: photos } }, { $inc: { photoCount: 1 } });
  if (!place.modifiedCount) throw new AppError(409, album.stage === "published" ? "Your website is live. Write to us to change its photos." : `You can add up to ${photos} photos.`);
  try {
    await AlbumPhoto.create({ albumId: album._id, ownerId: user._id, data, small });
  } catch (error) {
    await Album.updateOne({ _id: album._id }, { $inc: { photoCount: -1 } });
    throw error;
  }
}

async function findPhoto(user: UserDoc, id: string) {
  const photo = idSchema.safeParse(id).success ? await AlbumPhoto.findOne({ _id: id, ...(user.role === "admin" ? {} : { ownerId: user._id }) }) : null;
  if (!photo) throw notFoundError();
  return photo;
}
/** Everyone may see the photos of a live website. Before that, only its customer and admins. */
export async function readAlbumPhoto(user: UserDoc | null, id: string, small: boolean) {
  const photo = idSchema.safeParse(id).success ? await AlbumPhoto.findById(id) : null;
  const allowed = photo && (user?.role === "admin" || (user && photo.ownerId.equals(user._id)) || (await Album.exists({ _id: photo.albumId, stage: "published", slug: { $exists: true } })));
  if (!allowed) throw notFoundError();
  return photo[small ? "small" : "data"];
}

export async function removeAlbumPhoto(user: UserDoc, id: string) {
  const photo = await findPhoto(user, id);
  const album = await ownAlbum(user, photo.albumId.toString());
  if (album.stage === "published") throw new AppError(409, "Your website is live. Write to us to change its photos.");
  if ((await photo.deleteOne()).deletedCount) await Album.updateOne({ _id: album._id }, { $inc: { photoCount: -1 } });
}

async function adminFind(admin: UserDoc, id: string) {
  if (admin.role !== "admin") throw notFoundError();
  const album = idSchema.safeParse(id).success ? await Album.findById(id) : null;
  if (!album) throw notFoundError();
  return album;
}

/** Those waiting for the team come first. */
export async function adminAlbums(admin: UserDoc) {
  if (admin.role !== "admin") throw notFoundError();
  const albums = await Album.find().sort({ createdAt: -1 }).limit(300);
  const users = await User.find({ _id: { $in: albums.map((album) => album.ownerId) } });
  return albums.map((album) => ({
    id: album.id as string, title: `${albumTitle(album.kind)} website`, customer: users.find((u) => u._id.equals(album.ownerId))?.name ?? "Deleted account", stage: album.stage,
    photos: album.photoCount, maxPhotos: packageOf(album).photos, at: album.createdAt.toISOString(), waitsForAnswer: album.stage !== "new" && waits(album),
  })).sort((a, b) => Number(b.stage === "new" || b.waitsForAnswer) - Number(a.stage === "new" || a.waitsForAnswer));
}
/** New requests, and messages without an answer. */
export const albumsToDo = () => Album.countDocuments({ $or: [{ stage: "new" }, { $expr: { $eq: [{ $last: "$updates.by" }, "customer"] } }] });

export async function adminAlbum(admin: UserDoc, id: string) {
  const album = await adminFind(admin, id);
  const owner = await User.findById(album.ownerId);
  const words = photoWords[photoCode(album.id)];
  return { ...(await albumView(album)), customer: { name: owner?.name ?? "Deleted account", email: owner?.email ?? "", phone: album.phone },
    kind: album.kind, code: photoCode(album.id), /** Its folder, when the command has made it. */ folder: words && { ready: words.ready, address: album.slug ?? toAddress(words.title).replace(/-$/, "") } };
}

export async function updateAlbum(admin: UserDoc, id: string, { stage, text, websiteUrl, address = "" }: z.output<typeof albumUpdateSchema>) {
  const album = await adminFind(admin, id);
  const words = photoWords[photoCode(album.id)];
  if (stage !== "published") return void (await addUpdate(album, "team", text, { stage }));
  if (!words) {
    if (!websiteUrl) throw new AppError(400, "Make the website first, or add its address if it is somewhere else.");
    return void (await addUpdate(album, "team", text, { stage, websiteUrl }));
  }
  if (!words.ready) throw new AppError(400, `Change the words in templates/photo-websites/${photoCode(album.id)}/words.ts, then set ready to true.`);
  if (!album.photoCount) throw new AppError(400, "There are no photos yet. The customer adds them on their dashboard.");
  const problem = addressProblem(address) ?? ((await Album.exists({ slug: address, _id: { $ne: album._id } })) ? TAKEN : null);
  if (problem) throw new AppError(400, problem);
  try {
    await addUpdate(album, "team", text, { stage, slug: address });
  } catch (error) {
    // Two admins chose it at the same moment. The database lets only one have it.
    if ((error as { code?: number }).code === 11000) throw new AppError(409, TAKEN);
    throw error;
  }
}

async function sitePhotos(album: AlbumDoc): Promise<SitePhoto[]> {
  const photos = await AlbumPhoto.find({ albumId: album._id }).select("_id").sort({ _id: 1 });
  return photos.map(({ id }) => ({ src: `/api/albums/photos/${id}`, small: `/api/albums/photos/${id}?small` }));
}
/** What the public address shows. */
export async function publishedAlbum(address: string) {
  const album = await Album.findOne({ slug: address, stage: "published" });
  return album && { code: photoCode(album.id), words: photoWords[photoCode(album.id)], photos: await sitePhotos(album) };
}
/** The website while it is being made. */
export async function previewAlbum(admin: UserDoc, id: string) {
  const album = await adminFind(admin, id);
  return { code: photoCode(album.id), kind: album.kind, photos: await sitePhotos(album) };
}

/** Every photo in one zip file, made while it downloads. */
export async function zipAlbum(admin: UserDoc, id: string) {
  const album = await adminFind(admin, id);
  const ids = await AlbumPhoto.find({ albumId: album._id }).select("_id").sort({ _id: 1 });
  if (ids.length === 0) throw new AppError(404, "There are no photos to download yet.");
  async function* parts() {
    let ready: Uint8Array[] = [];
    const zip = new Zip((error, data) => { if (error) throw error; ready.push(data); });
    const flush = () => { const out = ready; ready = []; return out; };
    for (const [index, { _id }] of ids.entries()) {
      const photo = await AlbumPhoto.findById(_id); // one at a time, to keep memory low
      if (!photo) continue;
      const entry = new ZipPassThrough(`${String(index + 1).padStart(2, "0")}.jpg`);
      zip.add(entry);
      entry.push(new Uint8Array(photo.data), true);
      yield* flush();
    }
    zip.end();
    yield* flush();
  }
  return Readable.toWeb(Readable.from(parts())) as ReadableStream<Uint8Array>;
}
