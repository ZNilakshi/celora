import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { approvePlan, button, expectFitsPhone, field, signUp, openParts } from "./helpers";

const phone = { viewport: { width: 360, height: 740 }, hasTouch: true };
const picture = async (background: string) => ({ name: "photo.png", mimeType: "image/png", buffer: await sharp({ create: { width: 800, height: 1000, channels: 3, background } }).png().toBuffer() });

test("the host adds photos, a story, music, meals and a contact; the guest sees them and chooses a meal", async ({ page, browser }) => {
  test.setTimeout(120_000);
  const id = await signUp(page, `parts-${Date.now()}@example.com`);
  const saved = () => expect(page.getByRole("status").filter({ hasText: /^Saved\./ })).toBeVisible();

  await page.getByLabel("Add the main photo").setInputFiles(await picture("#c9a227"));
  await expect(page.getByRole("img", { name: "Main photo" })).toBeVisible();
  await page.getByLabel("Add photos or videos").setInputFiles([await picture("#88aa66"), await picture("#4477aa"), { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") }]);
  await expect(page.getByText(/notes.txt could not be read/)).toBeVisible();
  await expect(page.getByRole("list", { name: "Gallery" }).getByRole("listitem")).toHaveCount(2);
  await field(page, "Our story (optional)").fill("We met on a train to Ella.");
  await button(page, "Add a colour").click();
  await button(page, "Add a colour").click();
  await button(page, "Remove colour 2").click();
  await button(page, "My own song").click();
  await page.getByLabel("Choose a song").setInputFiles({ name: "song.m4a", mimeType: "audio/mp4", buffer: await readFile("public/samples/music.m4a") });
  await expect(page.getByLabel("Your song")).toBeVisible();
  await field(page, "Meal choices (optional)").fill("Chicken, Fish, Vegetarian");
  await field(page, "Contact name (optional)").fill("Sahan");
  await field(page, "WhatsApp number").fill("077 000 0005");
  await field(page, "Thank-you message (optional)").fill("See you by the lake.");
  await saved();
  await expectFitsPhone(page);
  await page.screenshot({ path: "screenshots/phone-editor-parts.jpg", type: "jpeg", fullPage: true });
  await page.reload();
  await openParts(page);
  await expect(field(page, "Meal choices (optional)")).toHaveValue("Chicken, Fish, Vegetarian");
  await expect(page.getByRole("list", { name: "Gallery" }).getByRole("listitem")).toHaveCount(2);

  await approvePlan(page, id);
  const post = (url: string, body: object) => page.evaluate(async ([to, data]) => (await fetch(to, { method: "POST", headers: { "Content-Type": "application/json" }, body: data })).status, [url, JSON.stringify(body)] as const);
  expect(await post(`/api/events/${id}/guests`, { guests: [{ name: "Nimal", seats: 2, side: "both", category: "Friends", eventIds: [id] }] })).toBe(200);
  expect(await post(`/api/events/${id}/publish`, {})).toBe(200);
  await page.goto("/app/guests");
  const link = await page.getByRole("main").locator("a[href*='wa.me']").first().getAttribute("href");
  const path = new URL(/https?:\S+\/i\/[a-z0-9-]+|https?:\/\/[^\s]+/.exec(decodeURIComponent(link!.split("text=")[1]))![0]).pathname;

  const guest = await (await browser.newContext(phone)).newPage();
  await guest.goto(path);
  await guest.getByRole("button", { name: /Open invitation/ }).click();
  await expect(button(guest, "Mute music")).toBeVisible();
  for (const name of ["Ama & Ravi", "Photos 1", "Photos 2"]) {
    const image = guest.getByRole("img", { name, exact: true });
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(800);
  }
  await expect(guest.getByText("We met on a train to Ella.")).toBeVisible();
  await expect(guest.getByText("See you by the lake.")).toBeVisible();
  await expect(guest.getByRole("link", { name: "WhatsApp Sahan" })).toHaveAttribute("href", "https://wa.me/94770000005");
  await guest.getByText("Yes, I'll be there").click();
  await guest.getByLabel("What would you like to eat? Person 1").selectOption("Fish");
  await expectFitsPhone(guest);
  await button(guest, "Send reply").click();
  await expect(guest.getByText("Thank you. Your reply is saved.")).toBeVisible();
  await expect(guest.getByText("1 Fish")).toBeVisible();
  await page.goto("/app/guests/replies");
  await expect(page.getByLabel("Meals")).toContainText("Fish1");
  await expect(page.getByLabel("Meals")).toContainText("Not chosen1");
  await button(page, "Record a reply for Nimal").click();
  await expect(page.getByLabel("Meal for person 1")).toHaveValue("Fish");
  await expectFitsPhone(page);
});

test("a change made while the editor is saving does not stop later changes from being saved", async ({ page }) => {
  test.setTimeout(90_000);
  await signUp(page, `saving-${Date.now()}@example.com`);
  const sent: string[] = [];
  let letGo = () => {};
  const held = new Promise<void>((done) => { letGo = done; });
  await page.route(/\/api\/events\/[a-f0-9]{24}$/, async (route) => {
    sent.push(route.request().postDataJSON().story);
    if (sent.length === 1) await held;
    await route.continue();
  });
  const story = field(page, "Our story (optional)");
  await story.fill("One");
  await expect.poll(() => sent).toEqual(["One"]);
  await story.fill("Two"); // the first save is still on its way
  letGo();
  await expect.poll(() => sent).toEqual(["One", "Two"]);
  await page.waitForTimeout(1500); // the timer of the second change comes after everything is saved
  await story.fill("Three");
  await expect.poll(() => sent).toEqual(["One", "Two", "Three"]);
  await expect(page.getByRole("status").filter({ hasText: /^Saved\./ })).toBeVisible();
});

test("music stops when the page is left, also in a preview", async ({ page }) => {
  test.setTimeout(60_000);
  await signUp(page, `quiet-${Date.now()}@example.com`);
  await button(page, "Celora melody").click();
  await button(page, "Preview").click();
  const preview = page.frames().find((frame) => frame.url().endsWith("/studio/preview"))!;
  const silent = () => preview.evaluate(() => document.querySelector("audio")!.paused);
  await preview.getByRole("button", { name: /Open invitation/ }).click();
  await expect.poll(silent).toBe(false);
  await button(page, "Edit").click();
  await expect.poll(silent).toBe(true);
  await button(page, "Preview").click();
  await preview.locator("[data-music]").click();
  await expect.poll(silent).toBe(false);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Guests" }).click();
  await expect(page.getByRole("heading", { name: "Guest list", level: 1 })).toBeVisible();
  if (!preview.isDetached()) expect(await silent()).toBe(true);
});
