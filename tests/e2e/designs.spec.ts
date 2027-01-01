import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { button, changePlan, expectFitsPhone, field, newAdmin, signUp, slip } from "./helpers";

const run = Date.now().toString(36);
const phone = { viewport: { width: 360, height: 740 }, hasTouch: true };
test.use(phone);

// Needs a wedding design in templates/custom. Make one with: npm run new-design -- wv-e2etest wedding/nil-manel
const code = existsSync("templates/custom") ? readdirSync("templates/custom").find((name) => name === "wv-e2etest") : undefined;

test("a custom design is made, followed on the dashboard and approved", async ({ page, browser }) => {
  test.skip(!code, "templates/custom/wv-e2etest is not there");
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const id = await signUp(page, `design-${run}@example.com`);
  await page.goto("/app");
  await changePlan(page, "Signature Custom");
  await button(page, "Tell us your idea").first().click();
  // One form asks about both. The homecoming can wait.
  await expect(field(page, "Venue of the wedding")).toHaveValue("Lake Hall");
  await expect(field(page, "Your idea for the homecoming")).toBeVisible();
  await page.getByLabel("I will add the homecoming later").check();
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
  const card = page.getByRole("region", { name: "Your wedding design" });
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
  await expect(card.getByText("Our first sketch")).toBeVisible();
  await expect(button(page, "Tell us your idea")).toHaveCount(0);
  await expect.poll(() => card.getByRole("img", { name: "Progress picture of the design" }).evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(600);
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
  await expect(card.getByText("Your design is ready.")).toBeVisible();
  await expectFitsPhone(page);
  await expect(card.frameLocator("iframe").getByRole("heading", { level: 1 })).toContainText("Ama");
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "screenshots/phone-design-progress.jpg", type: "jpeg", fullPage: true });
  await button(page, "Open the preview").click();
  const preview = page.frameLocator("dialog iframe");
  await preview.getByRole("button", { name: /Open invitation/ }).click();
  await expect(preview.getByRole("heading", { level: 1 })).toContainText("Ravi");
  await button(page, "Close preview").click();

  const stranger = await (await browser.newContext()).newPage();
  await signUp(stranger, `design-stranger-${run}@example.com`);
  await stranger.goto(`/design-preview/${id}`);
  await expect(stranger.getByRole("heading", { level: 1 })).not.toContainText("Ama");

  await card.getByRole("link", { name: "Approve or ask for changes" }).click();
  await expectFitsPhone(page);
  page.on("dialog", (dialog) => dialog.accept());
  await button(page, "Approve this design").click();
  await expect(page.getByText("You approved this design. It is now on your invitation.").filter({ visible: true })).toBeVisible();
  await expect(button(page, "Send message")).toBeVisible();
  await page.goto(`/app/studio/${id}`);
  await expect(button(page, "Your own design")).toHaveAttribute("aria-pressed", "true");
  await expect(page.frameLocator("iframe[title='Live preview']").getByText("Loading your preview…")).toHaveCount(0);
  expect(errors).toEqual([]);
});
