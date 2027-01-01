import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { approvePlan, button, changePlan, expectFitsPhone, field, newAdmin, signUp, slip, testDb } from "./helpers";

const run = Date.now().toString(36);
const phone = { viewport: { width: 360, height: 740 }, hasTouch: true };
test.use(phone);

// Needs a wedding design in templates/custom. Make one with: npm run new-design -- wv-e2etest wedding/nil-manel
const code = existsSync("templates/custom") ? readdirSync("templates/custom").find((name) => name === "wv-e2etest") : undefined;

test("a custom design is made, followed on the dashboard and approved", async ({ page, browser }) => {
  test.skip(!code, "templates/custom/wv-e2etest is not there");
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const id = await signUp(page, `design-${run}@example.com`);
  await page.goto("/app");
  await changePlan(page, "Signature Custom");
  await button(page, "Tell us your idea").first().click();
  // One form asks about both. The homecoming can wait.
  await expect(field(page, "Your idea for the homecoming (optional)")).toBeVisible();
  await field(page, "Your idea for the wedding").fill("Blue lotus at night");
  await button(page, "Send my idea").click();
  // The idea opens the conversation with the team.
  await expect(page).toHaveURL(new RegExp(`/app/design/${id}$`));
  const messages = page.getByRole("list", { name: "Messages" }).filter({ visible: true });
  await expect(messages.getByText("Blue lotus at night")).toBeVisible();
  await expect(page.getByRole("heading", { name: "What happens next" })).toBeVisible();
  await field(page, "Write a message").fill("Here is a photo we like");
  await page.locator("input[type=file]").filter({ visible: true }).or(page.locator("form input[type=file]")).first().setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: await slip() });
  await button(page, "Send message").click();
  await expect(messages.getByRole("listitem")).toHaveCount(2);
  await expect.poll(() => messages.getByRole("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(600);
  await expect(field(page, "Write a message")).toHaveValue("");
  await expect(page.getByRole("img", { name: "Progress picture of the design" }).filter({ visible: true })).toHaveCount(1); // only in the messages
  await expectFitsPhone(page);
  await page.screenshot({ path: "screenshots/phone-design-chat.jpg", type: "jpeg", fullPage: true });
  await page.goto("/app");
  const card = page.getByRole("region", { name: "Your websites" }).getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Wedding", exact: true }) });
  await expect(card.getByText("Your new design will appear here")).toBeVisible();
  await expect(card.getByText("We have your idea. We will contact you soon.")).toBeVisible();

  const admin = await newAdmin(browser, `design-admin-${run}@example.com`);
  await admin.setViewportSize(phone.viewport);
  await admin.goto("/admin/designs");
  await expect(admin.getByText("New message").first()).toBeVisible();
  await expectFitsPhone(admin);
  await admin.goto(`/admin/designs/${id}`);
  await expect(admin.getByText("Blue lotus at night").first()).toBeVisible();
  await expect(admin.getByText(`npm run new-design -- wv-${id.slice(-6)} wedding/araliya`)).toBeVisible();
  await expectFitsPhone(admin);
  // A picture first, before the design is on the website.
  await field(admin, "Message to the customer").fill("Our first sketch");
  await admin.locator("input[type=file]").setInputFiles({ name: "sketch.png", mimeType: "image/png", buffer: await slip() });
  await button(admin, "Send update").click();
  await expect(admin.getByText("Sent. The customer sees it on their dashboard.")).toBeVisible();
  await page.goto("/app");
  await expect.poll(() => card.getByRole("img", { name: "The latest picture of your design from our team" }).evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(600);
  await page.screenshot({ path: "screenshots/phone-design-sketch.jpg", type: "jpeg", fullPage: true });

  // Then the live design.
  await field(admin, "Design the customer sees").selectOption(`custom/${code}`);
  await button(admin, "Save").click();
  await expect(admin.getByText("Saved. The customer sees this on their dashboard.")).toBeVisible();
  await field(admin, "Progress").selectOption("review");
  await field(admin, "Message to the customer").fill("Please have a look");
  await button(admin, "Send update").click();
  await expect(admin.getByRole("listitem").filter({ hasText: "Please have a look" })).toBeVisible();
  await expect(field(admin, "Progress")).toHaveValue("review");
  await admin.screenshot({ path: "screenshots/phone-admin-design.jpg", type: "jpeg", fullPage: true });

  await page.goto("/app");
  await expect(card.getByText("Your design is ready.", { exact: false })).toBeVisible();
  await expectFitsPhone(page);
  await expect(card.frameLocator("iframe").getByRole("heading", { level: 1 })).toContainText("Ama");
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "screenshots/phone-design-progress.jpg", type: "jpeg", fullPage: true });
  await card.getByRole("button", { name: /^Open the preview/ }).click();
  const preview = page.frameLocator("dialog iframe");
  await preview.getByRole("button", { name: /Open invitation/ }).click();
  await expect(preview.getByRole("heading", { level: 1 })).toContainText("Ravi");
  await button(page, "Close preview").click();

  const stranger = await (await browser.newContext()).newPage();
  await signUp(stranger, `design-stranger-${run}@example.com`);
  await stranger.goto(`/design-preview/${id}`);
  await expect(stranger.getByRole("heading", { level: 1 })).not.toContainText("Ama");

  await card.getByRole("link", { name: /^Approve or ask for changes/ }).click();
  await expectFitsPhone(page);
  page.on("dialog", (dialog) => dialog.accept());
  await button(page, "Approve this design").click();
  await expect(page.getByText("You approved this design. It is now on your invitation.").filter({ visible: true })).toBeVisible();
  await expect(button(page, "Send message")).toBeVisible();
  await page.goto(`/app/studio/${id}`); // there is no editor for a design that our team made
  await expect(page).toHaveURL(new RegExp(`/app/design/${id}$`));
  await page.goto("/app");
  await expect(card.getByText("You approved this design.", { exact: false })).toBeVisible();
  await expect(card.locator("iframe")).toHaveAttribute("src", `/my-invitation/${id}`);
  await expect(card.getByRole("link", { name: /^Edit/ })).toHaveCount(0);

  // After paying they publish, and the phone still shows their own design.
  await approvePlan(page, id);
  await page.goto("/app");
  const early = page.getByText("Need the links before your design is ready?"); // the homecoming has no design yet
  await early.click();
  await button(page, "Publish both invitations").click();
  await expect(card.getByText("Published", { exact: true })).toBeVisible({ timeout: 30_000 });
  const slug = await testDb(async (db) => (await db.collection("events").findOne({ "draft.templateId": `custom/${code}`, ownerId: (await db.collection("users").findOne({ email: `design-${run}@example.com` }))!._id, coveredBy: { $exists: false } }))!.slug as string);
  expect(slug).toBeTruthy();
  await page.waitForTimeout(500);
  await expectFitsPhone(page);
  await page.screenshot({ path: "screenshots/phone-design-live.jpg", type: "jpeg", fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: "screenshots/computer-design-live.jpg", type: "jpeg", fullPage: true });
  expect(errors).toEqual([]);
});
