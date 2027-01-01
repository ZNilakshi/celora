import { expect, test, type Page } from "@playwright/test";
import mongoose from "mongoose";
import { button, changePlan, expectFitsPhone, field, PASSWORD, signUp, testDb } from "./helpers";

const run = Date.now().toString(36);
const phone = { viewport: { width: 360, height: 740 }, hasTouch: true };
test.use(phone);

async function finishSignUp(page: Page, email: string) {
  await field(page, "Date").fill("2028-03-10");
  await field(page, "Venue").fill("Lake Hall");
  await button(page, /^Next$/).click();
  await field(page, "Your name").fill("Ama Test");
  await field(page, "Phone").fill("077 000 0000");
  await field(page, "Email").fill(email);
  await field(page, "Password").fill(PASSWORD);
  await button(page, "Create invitation").click();
  await expect(page).toHaveURL(/\/app\/studio\/[a-f0-9]{24}$/, { timeout: 15_000 }); // hashing passwords takes long when the tests all sign up at once
  await expect(page.getByRole("heading", { name: "Your invitation" })).toBeVisible();
  return page.url().split("/").pop()!;
}

test("a corporate event, from the design to a guest's reply", async ({ page, browser }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" }); // the slides wait for the test
  await page.goto("/designs/corporate");
  await expect(async () => { // a tap before the page has finished loading does nothing
    await page.getByRole("button", { name: "Next Corporate design" }).click();
    await expect(page.locator("[data-middle]").getByRole("heading", { name: "Meridian" })).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.getByRole("link", { name: "Create with Meridian" }).click();
  await page.emulateMedia({ reducedMotion: null });
  await expect(page.getByRole("heading", { name: "What is the event?" })).toBeVisible({ timeout: 15_000 }); // often the first request to a new database
  await expect(page.getByRole("button", { name: "Homecoming" })).toHaveCount(0);
  await field(page, "Event name").fill("Partner Day");
  await button(page, /^Next$/).click();
  await expect(page.getByText("Enter the company name")).toBeVisible();
  await field(page, "Company name").fill("Test Traders");
  await expectFitsPhone(page);
  await button(page, /^Next$/).click();
  const id = await finishSignUp(page, `corporate-${run}@example.com`);

  // The editor offers only corporate designs, and nothing about couples.
  await expect(button(page, "Sandhya")).toBeVisible();
  await expect(button(page, "Araliya")).toHaveCount(0);
  await expect(page.getByLabel("This is a nekath time")).toHaveCount(0);
  await field(page, "Company name").fill("Test Traders Ltd");
  await expect(page.getByText(/^Saved\./)).toBeVisible();
  await expectFitsPhone(page);

  await page.goto(`/app/pay/${id}`);
  await expect(page.getByRole("heading", { name: "Corporate Basic plan" })).toBeVisible();
  await expect(page.getByText("Rs. 35,000")).toHaveCount(0);
  await expect(page.locator("output")).toHaveText("Rs. 15,000");
  await expect(page.getByLabel(/Guest gallery/)).toHaveCount(0);
  await expectFitsPhone(page);

  await page.goto(`/app/planner/budget?event=${id}`);
  await expect(page.getByText("The planner is for weddings and homecomings.")).toBeVisible();

  await testDb((db) => db.collection("events").updateOne({ _id: new mongoose.Types.ObjectId(id) }, { $set: { status: "paid", planId: "corporate-basic", paidAmount: 15000 } }));
  await page.goto("/app");
  await expect(page.getByRole("link", { name: "Checklist" })).toHaveCount(0);
  await expectFitsPhone(page);
  await button(page, "Publish now").click();
  await expect(page.getByText("Your invitation is live.")).toBeVisible();

  await page.goto(`/app/guests/add?event=${id}`);
  await expect(page.getByLabel("Side")).toHaveCount(0);
  await field(page, "Guest 1").fill("Nimal Perera");
  await button(page, "Add 1 guest").click();
  await expect(page.getByText("1 guest added")).toBeVisible();
  await page.goto(`/app/guests?event=${id}`);
  await expect(page.getByText("2 seats, Family", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Gallery" })).toHaveCount(0);
  expect(decodeURIComponent((await page.getByRole("link", { name: "Send to Nimal Perera on WhatsApp" }).getAttribute("href"))!)).toContain("You are invited to Partner Day.");
  const link = (await page.getByRole("link", { name: /\/i\/nimal-perera-/ }).getAttribute("href"))!;

  const guest = await (await browser.newContext(phone)).newPage();
  await guest.goto(link);
  await expect(guest).toHaveTitle("Partner Day: corporate event invitation");
  await guest.getByRole("button", { name: /Open invitation/ }).click();
  await expect(guest.getByText("Test Traders Ltd")).toBeVisible();
  await guest.getByRole("radio", { name: "Yes, I'll be there" }).check();
  await button(guest, "Send reply").click();
  await expect(guest.getByText("Thank you. Your reply is saved.")).toBeVisible();
  await expectFitsPhone(guest);
});

test("a birthday plan starts a birthday, with the age in the design", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/sign-up?plan=birthday-complete");
  await expect(page.getByRole("heading", { name: "Whose birthday is it?" })).toBeVisible();
  await field(page, "Name").fill("Amaya");
  await field(page, "Turning (optional)").fill("seven");
  await button(page, /^Next$/).click();
  await expect(page.getByText("Enter the age in numbers, or leave it empty")).toBeVisible();
  await field(page, "Turning (optional)").fill("7");
  await button(page, /^Next$/).click();
  await finishSignUp(page, `birthday-${run}@example.com`);
  // The plan from the Plans page stays, and this one is a customized service.
  await expect(page.getByRole("heading", { name: "Complete plan" })).toBeVisible();
  await button(page, "Tell us your idea").click();
  await expect(field(page, "Plan")).toHaveValue("birthday-complete");
  await expect(field(page, "Plan").locator("option")).toHaveText(["Birthday Complete"]);
  await button(page, "Close").click();
  await changePlan(page, "Essential");
  await expect(button(page, "Tell us your idea")).toHaveCount(0);
  await button(page, "Sarungal").click();
  await expect(page.getByText(/^Saved\./)).toBeVisible();
  await button(page, "Preview").click();
  const preview = page.frameLocator("iframe");
  await preview.getByRole("button", { name: /Open invitation/ }).click();
  await expect(preview.getByRole("heading", { level: 1 })).toHaveText("Amaya");
  await expect(preview.locator("svg text")).toHaveText("7");
});

test("a baby shower can have one parent's name", async ({ page }) => {
  await page.goto("/sign-up?template=baby-shower%2Fsihina");
  await field(page, "Parent's name").fill("Sanduni");
  await button(page, /^Next$/).click();
  await finishSignUp(page, `baby-${run}@example.com`);
  await page.goto("/app");
  await expect(page.getByRole("heading", { name: "Sanduni", exact: true })).toBeVisible();
  await expectFitsPhone(page);
});

test("the editor shows a phone and a computer, and its parts close and open", async ({ page }) => {
  test.setTimeout(45_000);
  await signUp(page, `parts-${Date.now().toString(36)}@example.com`);
  const part = (name: string) => page.getByRole("button", { name, exact: true });
  for (const name of ["Design", "Names and words", "Date and venue", "Programme"]) {
    await expect(part(name)).toHaveAttribute("aria-expanded", "true");
    await part(name).click();
    await expect(part(name)).toHaveAttribute("aria-expanded", "false");
  }
  await expect(field(page, "First name")).toHaveCount(0);
  await expect(page.getByText("Ama & Ravi", { exact: true })).toBeVisible();
  await expectFitsPhone(page);

  // What was typed is still there, also in the date, which keeps its own text.
  await part("Date and venue").click();
  await field(page, "Date").fill("2028-04-20");
  await part("Date and venue").click();
  await part("Date and venue").click();
  await expect(field(page, "Date")).toHaveValue("2028-04-20");

  const inside = () => page.frames().find((frame) => frame.url().endsWith("/studio/preview"))!.evaluate(() => innerWidth);
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 740 });
    if (width === 360) await part("Preview").click();
    await part("Computer").click();
    await expect.poll(inside).toBe(1280);
    expect((await page.locator("iframe[title='Live preview']").boundingBox())!.width).toBeLessThan(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await part("Phone").click();
    await expect.poll(inside).toBeLessThanOrEqual(360);
  }
});
