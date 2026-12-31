import mongoose from "mongoose";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { arrange, photoCode, type PhotoSiteWords } from "@/lib/photo-site";
import { connectDb } from "@/server/db";
import { Album, User, type UserDoc } from "@/server/models";
import { albumUpdateSchema } from "@/server/schemas";
import { signUp } from "@/server/services/accounts";
import { addAlbumPhoto, adminAlbum, adminAlbums, albumsToDo, myAlbum, myAlbums, previewAlbum, publishedAlbum, readAlbumPhoto, removeAlbumPhoto, requestAlbum, updateAlbum, writeToTeam, zipAlbum } from "@/server/services/albums";

const words = vi.hoisted((): Record<string, PhotoSiteWords> => ({}));
vi.mock("@/generated/photo-words", () => ({ photoWords: words }));

const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from("photo")]);
const status = (promise: Promise<unknown>) => promise.then(() => "ok", (error) => error.status ?? error);
const account = (email: string) => signUp({ name: "Test", email, phone: "94770000000", password: "correct horse" });
const wanted = { kind: "wedding", packageId: "album-25", phone: "94771111111", theme: "Tea hills" } as const;
let ama: UserDoc, other: UserDoc, admin: UserDoc;

beforeAll(async () => {
  await connectDb();
  [ama, other, admin] = await Promise.all([account("album-ama@example.com"), account("album-other@example.com"), account("album-admin@example.com")]);
  await User.updateOne({ _id: admin._id }, { $set: { role: "admin" } });
  admin.role = "admin";
});
afterAll(() => mongoose.disconnect());

test("a request is private to its customer and the team", async () => {
  const { id } = await requestAlbum(ama, wanted);
  await addAlbumPhoto(ama, id, JPG, JPG);
  const { photos: [photo] } = await myAlbum(ama, id);
  expect(await Promise.all([myAlbum(other, id), writeToTeam(other, id, "x"), addAlbumPhoto(other, id, JPG, JPG), readAlbumPhoto(other, photo, true), removeAlbumPhoto(other, photo),
    adminAlbums(ama), adminAlbum(ama, id), updateAlbum(ama, id, { stage: "making", text: "x" }), zipAlbum(ama, id)].map(status))).toEqual(Array(9).fill(404));
  expect(await myAlbums(other)).toEqual([]);
  expect((await readAlbumPhoto(admin, photo, false)).equals(JPG)).toBe(true);
  expect(await status(requestAlbum(admin, wanted))).toBe(403);
});

test("photos stop at the package's limit, even when sent together", async () => {
  const { id } = await requestAlbum(ama, wanted);
  expect(await status(addAlbumPhoto(ama, id, Buffer.from("%PDF-1.7"), JPG))).toBe(400);
  await Album.updateOne({ _id: id }, { $set: { photoCount: 23 } });
  const results = await Promise.all(Array.from({ length: 5 }, () => status(addAlbumPhoto(ama, id, JPG, JPG))));
  expect(results.filter((result) => result === "ok")).toHaveLength(2);
  await removeAlbumPhoto(ama, (await myAlbum(ama, id)).photos[0]);
  expect(await status(addAlbumPhoto(ama, id, JPG, JPG))).toBe("ok");
});

test("the team follows a request until it is live", async () => {
  const before = await albumsToDo();
  const { id } = await requestAlbum(ama, wanted);
  expect(await albumsToDo()).toBe(before + 1);
  await updateAlbum(admin, id, { stage: "contacted", text: "Hello" });
  expect(await albumsToDo()).toBe(before);
  await writeToTeam(ama, id, "Hi");
  expect((await adminAlbums(admin)).find((album) => album.id === id)?.waitsForAnswer).toBe(true);
  expect(await status(updateAlbum(admin, id, { stage: "published", text: "Live" }))).toBe(400);
  await updateAlbum(admin, id, { stage: "published", text: "Live", websiteUrl: "https://example.com" });
  expect(await myAlbum(ama, id)).toMatchObject({ stage: "published", websiteUrl: "https://example.com", price: 25_000 });
  expect(await status(addAlbumPhoto(ama, id, JPG, JPG))).toBe(409);
  expect(albumUpdateSchema.safeParse({ stage: "published", text: "x", websiteUrl: "javascript:alert(1)" }).success).toBe(false);
});

test("a website made here opens for everyone only when it is live", async () => {
  const { id } = await requestAlbum(ama, wanted);
  const publish = (address: string) => status(updateAlbum(admin, id, { stage: "published", text: "Live", address }));
  words[photoCode(id)] = { ready: false, title: "Ama & Ravi", description: "" };
  expect((await adminAlbum(admin, id)).folder).toEqual({ ready: false, address: "ama-ravi" });
  expect(await publish("ama-ravi")).toBe(400); // still our example's words
  words[photoCode(id)].ready = true;
  expect(await publish("ama-ravi")).toBe(400); // no photos
  await addAlbumPhoto(ama, id, JPG, JPG);
  const { photos: [photo] } = await myAlbum(ama, id);
  expect([await publish("Ama Ravi"), await status(readAlbumPhoto(null, photo, true)), await publishedAlbum("ama-ravi")]).toEqual([400, 404, null]);
  expect(await publish("ama-ravi")).toBe("ok");
  expect(await myAlbum(ama, id)).toMatchObject({ websiteUrl: "/photos/ama-ravi" });
  expect((await publishedAlbum("ama-ravi"))?.photos).toHaveLength(1);
  expect((await readAlbumPhoto(null, photo, true)).equals(JPG)).toBe(true);

  const second = await requestAlbum(other, wanted);
  words[photoCode(second.id)] = { ready: true, title: "x", description: "" };
  await addAlbumPhoto(other, second.id, JPG, JPG);
  expect(await status(updateAlbum(admin, second.id, { stage: "published", text: "Live", address: "ama-ravi" }))).toBe(400);
  expect(await status(previewAlbum(ama, id))).toBe(404);

  await updateAlbum(admin, id, { stage: "making", text: "One change" }); // closed again
  expect([await publishedAlbum("ama-ravi"), await status(readAlbumPhoto(null, photo, true))]).toEqual([null, 404]);
});

test("photos go to the places in words.ts, and the others follow", () => {
  const photos = ["a", "b", "c", "d"].map((src) => ({ src, small: src }));
  const { photo, rest } = arrange(photos, [{ number: 3, caption: "Top" }, { number: 9, caption: "Missing" }]);
  expect([photo(0), photo(1).of, rest.map((item) => item.alt)]).toEqual([{ of: photos[2], alt: "Top" }, undefined, ["Photo 1", "Photo 2", "Photo 4"]]);
});
