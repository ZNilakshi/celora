import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { button, expectFitsPhone, field, newAdmin, PASSWORD } from "./helpers";

const photo = (background: string) => sharp({ create: { width: 1200, height: 900, channels: 3, background } }).jpeg().toBuffer();

test("a visitor previews, joins, and follows a photo website with the team", async ({ page, browser }) => {
  test.setTimeout(90_000);
  const run = `${Date.now()}${test.info().workerIndex}`;
  await page.goto("/albums");
  const piles = page.getByRole("list", { name: "Photo websites" }).getByRole("link");
  await expect(piles).toHaveCount(4);
  await piles.filter({ hasText: "Newborn baby" }).click();
  await expect(page).toHaveURL("/albums/newborn", { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Newborn baby");
  await expectFitsPhone(page);
  await button(page, "Try the website").click();
  const phone = page.frameLocator("dialog iframe");
  await expect(phone.getByRole("heading", { level: 1 })).toHaveText("Senuli");
  // A tap before the preview has finished loading does nothing, so tap again.
  await expect(async () => {
    await phone.getByRole("button", { name: "Open the picture: My first friend" }).click({ timeout: 1000 });
    await expect(phone.getByRole("dialog", { name: "My first friend" })).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.keyboard.press("Escape"); // closes the picture, not the preview
  await expect(phone.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("link", { name: "Ask for a website like this" }).click();

  await expect(page.getByRole("radio", { name: "Newborn baby" })).toBeChecked();
  const sizes = page.getByRole("group", { name: "How many photos?" }).locator("label");
  await expect(sizes).toHaveText(["25 photos", "50 photos"]); // no price is decided for this one
  await page.getByRole("group", { name: "What is it for?" }).getByText("Wedding and pre-shoot", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "Wedding and pre-shoot" })).toBeChecked();
  await expect(sizes).toHaveText(["25 photos Rs. 25,000", "50 photos Rs. 35,000"]);
  await button(page, "Send request").click();
  await expect(page.getByText("Tell us a little about your theme")).toBeVisible();
  await field(page, "Your theme").fill("Tea hills at sunset");
  await field(page, "Your name").fill(`Ishara ${run}`);
  await field(page, "Phone number").fill("077 000 0011");
  await field(page, "Email").fill(`album-${run}@example.com`);
  await field(page, "Password").fill(PASSWORD);
  await expectFitsPhone(page);
  await button(page, "Send request").click();
  await expect(page).toHaveURL(/\/app\/albums\/[a-f0-9]{24}$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { name: "Wedding and pre-shoot website" })).toBeVisible();
  await expect(page.getByText("Tea hills at sunset")).toBeVisible();

  await page.locator("input[type=file]").filter({ visible: true }).or(page.locator("input[type=file]")).first().setInputFiles([
    { name: "one.jpg", mimeType: "image/jpeg", buffer: await photo("#c5432f") }, { name: "two.jpg", mimeType: "image/jpeg", buffer: await photo("#2c5f4a") }]);
  await expect(page.getByText("2 of 25 photos added")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Remove photo 1").click();
  await expect(page.getByText("1 of 25 photos added")).toBeVisible();
  await expect.poll(() => page.getByRole("img", { name: "Photo 1" }).evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(800);
  await expectFitsPhone(page);
  const url = page.url();

  const admin = await newAdmin(browser, `album-admin-${run}@example.com`);
  await admin.goto("/admin/albums");
  await admin.getByRole("link", { name: `Ishara ${run}` }).click();
  await expect(admin.getByText("+94770000011")).toBeVisible();
  const download = admin.waitForEvent("download");
  await admin.getByRole("link", { name: "Download all photos" }).click();
  expect((await download).suggestedFilename()).toBe("album-photos.zip");
  await field(admin, "Message to the customer").fill("Shall we use orange?");
  await button(admin, "Send update").click();
  await expect(admin.getByText("Sent. The customer sees it")).toBeVisible();

  await page.goto("/app");
  await expect(page.getByText("Our team wrote to you.")).toBeVisible();
  await expectFitsPhone(page);
  await page.getByRole("link", { name: "Open Wedding and pre-shoot website" }).click();
  await expect(page.getByText("Shall we use orange?")).toBeVisible();
  await field(page, "Write a message").fill("Yes please");
  await button(page, "Send message").click();
  await expect(page.getByLabel("Messages").getByText("Yes please")).toBeVisible();

  await field(admin, "Progress").selectOption("published");
  await field(admin, "Message to the customer").fill("It is live");
  await button(admin, "Send update").click();
  await expect(admin.getByText("Make the website first")).toBeVisible();
  await field(admin, "Address of the finished website").fill("https://example.com/ishara");
  await button(admin, "Send update").click();
  await expect(admin.getByText("Sent. The customer sees it")).toBeVisible();
  await admin.goto("/admin/albums");
  await expectFitsPhone(admin);
  await page.goto(url);
  await expect(page.getByRole("link", { name: "Open your website" })).toHaveAttribute("href", "https://example.com/ishara");
  await expect(button(page, /Remove photo/)).toHaveCount(0);

  // Someone with an account signs in and comes back to the same request.
  const other = await (await browser.newContext()).newPage();
  await other.goto("/albums/request?kind=pregnancy");
  await other.getByRole("link", { name: "I already have an account" }).click();
  await expect(other.getByRole("heading", { name: "Sign in", level: 1 })).toBeVisible();
  await field(other, "Email").fill(`album-${run}@example.com`);
  await field(other, "Password").fill(PASSWORD);
  await button(other, "Sign in").click();
  await expect(other).toHaveURL(/\/albums\/request\?kind=pregnancy$/);
  await expect(other.getByRole("radio", { name: "Pregnancy shoot" })).toBeChecked();
  await expect(field(other, "Phone number")).toHaveValue("+94770000011");
  await expect(field(other, "Password")).toHaveCount(0);

  // The header shows who is signed in, until they sign out.
  await other.setViewportSize({ width: 360, height: 740 });
  await other.goto("/plans");
  await button(other, `Your profile, Ishara ${run}`).click();
  await expect(other.getByText(`album-${run}@example.com`)).toBeVisible();
  await expect(other.getByRole("link", { name: "My dashboard" })).toHaveAttribute("href", "/app");
  await expectFitsPhone(other);
  await other.screenshot({ path: "screenshots/phone-profile.jpg", type: "jpeg" });
  await button(other, "Sign out").click();
  await expect(other).toHaveURL("/");
  await expect(other.getByRole("button", { name: /^Your profile/ })).toHaveCount(0);
});
