import { expect, type Browser, type Page } from "@playwright/test";
import mongoose from "mongoose";
import sharp from "sharp";

export async function expectFitsPhone(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  // Links inside a sentence and visually hidden controls are exempt from the 44px rule. So is what stands on the floor plan, which can be zoomed: the tray under it and the list have the same things, full size.
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("a, button, input:not([type=radio], [type=checkbox]), label:has(input), select, textarea, summary")]
      .filter((el) => el.checkVisibility() && !el.classList.contains("sr-only") && !el.closest("p") && !el.closest("[data-floor]"))
      .map((el) => ({ text: el.textContent || el.getAttribute("aria-label"), box: el.getBoundingClientRect() }))
      .filter(({ box }) => box.height < 43.5 || box.width < 43.5)
      .map(({ text, box }) => `${text}: ${box.width}x${box.height}`),
  );
  expect(small).toEqual([]);
}

export const PASSWORD = "correct horse battery";
// Pages left behind stay hidden in the document, so look at visible parts only.
export const field = (page: Page, label: string) => page.getByLabel(label, { exact: true }).filter({ visible: true });
export const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

/** The parts of the editor start closed. */
export async function openParts(page: Page) {
  const closed = page.locator("main h2 button[aria-expanded=false]");
  await expect(closed.first()).toBeVisible();
  while (await closed.count()) await closed.first().click();
}

export async function signUp(page: Page, email: string) {
  await page.emulateMedia({ reducedMotion: "reduce" }); // the slides wait for the test
  await page.goto("/designs/wedding");
  await page.getByRole("link", { name: "Create with Araliya" }).click();
  await page.emulateMedia({ reducedMotion: null });
  await button(page, /^Next$/).click();
  await expect(page.getByText("Enter the first name")).toBeVisible();
  await field(page, "First name").fill("Ama");
  await field(page, "Partner's first name").fill("Ravi");
  await button(page, /^Next$/).click();
  await field(page, "Date").fill("2028-03-10");
  await field(page, "Venue").fill("Lake Hall");
  await button(page, /^Next$/).click();
  await field(page, "Your name").fill("Ama Test");
  await field(page, "Phone").fill("077 000 0000");
  await field(page, "Email").fill(email);
  await field(page, "Password").fill(PASSWORD);
  await expectFitsPhone(page);
  await button(page, "Create invitation").click();
  await expect(page).toHaveURL(/\/app\/studio\/[a-f0-9]{24}$/, { timeout: 30_000 }); // hashing passwords takes long when the tests all sign up at once
  await expect(page.getByRole("heading", { name: "Your invitation" })).toBeVisible();
  expect(await page.evaluate(() => scrollY)).toBe(0); // it starts at its top
  await openParts(page);
  return page.url().split("/").pop()!;
}

export async function newAdmin(browser: Browser, email: string) {
  const page = await (await browser.newContext()).newPage();
  await signUp(page, email);
  const db = await mongoose.createConnection("mongodb://127.0.0.1:27028/celora").asPromise();
  await db.collection("users").updateOne({ email }, { $set: { role: "admin" } });
  await db.close();
  return page;
}

export const slip = () => sharp({ create: { width: 600, height: 900, channels: 3, background: "#dfe9e2" } })
  .composite([{ input: Buffer.from('<svg width="600" height="900"><text x="60" y="120" font-size="44" font-family="sans-serif">TEST BANK SLIP</text></svg>') }]).png().toBuffer();

export async function testDb<T>(work: (db: mongoose.Connection) => Promise<T>) {
  const db = await mongoose.createConnection("mongodb://127.0.0.1:27028/celora").asPromise();
  try {
    return await work(db);
  } finally {
    await db.close();
  }
}

/** Skips the bank slip, which has its own test. Leaves a paid wedding and homecoming, ready to publish. */
export async function approvePlan(page: Page, id: string) {
  await testDb((db) => db.collection("events").updateOne({ _id: new mongoose.Types.ObjectId(id) }, { $set: { status: "paid", planId: "wedding-signature-custom", paidAmount: 20000, guestGallery: true } }));
  const status = await page.evaluate(async (url) => (await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ date: "2028-03-12", time: "18:00", venueName: "Family Home", venueAddress: "" }) })).status, `/api/events/${id}/second`);
  expect(status).toBe(200);
}

/** Changes the plan in its own window, from any page that shows the plan. */
export async function changePlan(page: Page, name: string) {
  await button(page, "Change plan").click();
  await page.getByRole("radio", { name }).check();
  await button(page, "Use this plan").click();
  await expect(page.getByRole("heading", { name: `${name} plan` })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}
