import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";
import mongoose from "mongoose";
import sharp from "sharp";
import { button, expectFitsPhone, field, newAdmin, testDb } from "./helpers";

// Needs a folder before the build: npm run new-photo-website -- ph-e2e7e5 newborn, with ready set to true in words.ts.
const CODE = "e2e7e5";
test.skip(!existsSync(`templates/photo-websites/ph-${CODE}`), "the test folder is not there");

test("the team publishes a photo website made with the command", async ({ browser, page }) => {
  test.setTimeout(60_000);
  const run = Date.now();
  const address = `senuli-${run}`;
  const id = new mongoose.Types.ObjectId(`${run.toString(16).padStart(18, "0").slice(-18)}${CODE}`);
  const ownerId = new mongoose.Types.ObjectId();
  await testDb((db) => db.collection("albums").insertOne({ _id: id, ownerId, kind: "newborn", packageId: "album-25", phone: "94770000013", stage: "making", photoCount: 0, updates: [{ _id: new mongoose.Types.ObjectId(), by: "customer", text: "Moons", at: new Date() }], createdAt: new Date() }));
  const admin = await newAdmin(browser, `photo-admin-${run}@example.com`);

  // Without photos, sample photos show how it will look.
  await admin.goto(`/photo-preview/${id}`);
  await expect(admin.getByRole("heading", { level: 1, name: "Senuli" })).toBeVisible();
  await expect(button(admin, /^Open the picture/)).toHaveCount(4);
  await page.goto(`/photo-preview/${id}`); // only for the team
  await expect(page).toHaveURL(/\/sign-in/);

  const photos = await Promise.all(["#e6b8a2", "#7f9f86", "#27425a", "#f2c56b", "#b04e2a", "#5f8fae", "#c7d6bb"].map(async (background, i) => {
    const data = await sharp({ create: { width: i % 2 ? 900 : 1400, height: i % 2 ? 1600 : 900, channels: 3, background } }).jpeg().toBuffer();
    return { albumId: id, ownerId, data, small: data };
  }));
  await testDb(async (db) => { await db.collection("albumphotos").insertMany(photos); await db.collection("albums").updateOne({ _id: id }, { $set: { photoCount: photos.length } }); });

  await admin.goto(`/admin/albums/${id}`);
  await expect(admin.getByRole("link", { name: "Preview the website" })).toBeVisible();
  await field(admin, "Progress").selectOption("published");
  await expect(field(admin, "Website address")).toHaveValue("senuli");
  await field(admin, "Website address").fill(address);
  await field(admin, "Message to the customer").fill("It is live");
  await expectFitsPhone(admin);
  await button(admin, "Send update").click();
  await expect(admin.getByText("Sent. The customer sees it")).toBeVisible();

  // Anyone with the address can open it, without an account.
  await page.goto(`/photos/${address}`);
  await expect(page).toHaveTitle("Senuli");
  await expect(page.getByText("Add your own photos")).toHaveCount(0);
  await expect(button(page, /^Open the picture/)).toHaveCount(6); // 4 places and 2 more
  expect(await page.locator("header img").evaluate((img: HTMLImageElement) => img.decode().then(() => img.naturalWidth))).toBe(1400);
  await expectFitsPhone(page);
  await expect(async () => {
    await button(page, "Open the picture: Photo 7").click({ timeout: 1000 });
    await expect(page.getByRole("dialog", { name: "Photo 7" }).getByRole("img")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.goto("/photos/nobody-here");
  await expect(page.getByRole("heading", { name: "This page is not here" })).toBeVisible();
});
