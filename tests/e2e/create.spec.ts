import { expect, test } from "@playwright/test";
import mongoose from "mongoose";
import { changePlan, button, expectFitsPhone, field, newAdmin, PASSWORD, signUp, slip, openParts } from "./helpers";

// In order, because the first payment test needs a site without bank details.
test.describe.configure({ mode: "default" });

test("create, edit, pay with a bank slip, get approved, publish and share", async ({ page, browser }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const run = Date.now().toString(36);
  const id = await signUp(page, `ama-${run}@example.com`);

  // Edit, with a live preview, saved to the account.
  await expectFitsPhone(page);
  await button(page, "Preview").click();
  const phone = page.frameLocator("iframe[title='Live preview']");
  await phone.getByRole("button", { name: /Open invitation/ }).click();
  await expect(phone.getByRole("heading", { level: 1 })).toBeVisible();
  await button(page, "Edit").click();
  await field(page, "First name").fill("Amaya");
  await button(page, "Preview").click();
  await expect(phone.getByRole("heading", { level: 1 })).toHaveText(/Amaya.*Ravi/);
  await button(page, "Edit").click();
  await expect(page.getByText(/^Saved\./)).toBeVisible();
  await page.reload();
  await openParts(page);
  await expect(field(page, "First name")).toHaveValue("Amaya");

  // Another customer cannot see it, and customers cannot open the admin area.
  const admin = await newAdmin(browser, `admin-${run}@example.com`);
  await page.goto("/admin");
  await expect(page.getByText("This page is not here")).toBeVisible();
  const stranger = await (await browser.newContext()).newPage();
  await signUp(stranger, `stranger-${run}@example.com`);
  await stranger.goto(`/app/pay/${id}`);
  await expect(stranger.getByText("This page is not here")).toBeVisible();
  const signedOut = await (await browser.newContext()).newPage();
  await signedOut.goto("/app");
  await expect(signedOut).toHaveURL(/\/sign-in$/);

  // Before the bank details exist, the upload box is visible but closed, with the reason.
  await page.goto(`/app/pay/${id}`);
  await expect(page.getByText("Our bank details are not here yet.")).toBeVisible();
  await expect(page.getByText("Add your bank slip")).toBeVisible();
  await expect(page.locator("input[type=file]")).toBeDisabled();
  await expect(button(page, "Send for approval")).toBeDisabled();

  // Admin adds bank details.
  await admin.goto("/admin/settings");
  await field(admin, "Bank").fill("Test Bank");
  await field(admin, "Branch").fill("Test Branch");
  await field(admin, "Account name").fill("Test Account");
  await field(admin, "Account number").fill("0000000000");
  await button(admin, "Save bank details").click();
  await expect(admin.getByText(/Customers see these details now/)).toBeVisible();

  // Customer pays.
  await page.goto("/app");
  // The plan is chosen before paying. The payment page shows only that one.
  await expect(page.getByRole("heading", { name: "Complete plan" })).toBeVisible();
  await expect(button(page, "Tell us your idea")).toHaveCount(0);
  await changePlan(page, "Signature Custom");
  await expectFitsPhone(page);
  await button(page, "Tell us your idea").first().click();
  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveCount(2); // only the two ideas
  await expectFitsPhone(page);
  await page.screenshot({ path: "screenshots/phone-both-ideas.jpg", type: "jpeg", fullPage: true });
  await button(page, "Close").click();
  await page.getByRole("link", { name: "Pay and publish" }).click();
  await expect(page.locator("output")).toHaveText("Rs. 20,000");
  await expect(page.getByRole("heading", { name: "Your homecoming" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Essential" })).toHaveCount(0);
  for (const [plan, total] of [["Complete", "10,000"], ["Essential", "5,000"]]) {
    await changePlan(page, plan);
    await expect(page.locator("output")).toHaveText(`Rs. ${total}`);
  }
  await expect(page.getByRole("heading", { name: "Your homecoming" })).toHaveCount(0);
  await page.reload();
  await expect(page.locator("output")).toHaveText("Rs. 5,000");
  await page.getByLabel(/Guest gallery/).check();
  await expect(page.locator("output")).toHaveText("Rs. 7,000");
  await expect(page.getByText("0000000000")).toBeVisible();
  await expectFitsPhone(page);
  await button(page, "Send for approval").click();
  await expect(page.getByText("Add a photo or PDF of your bank slip.")).toBeVisible();
  await page.locator("input[type=file]").setInputFiles({ name: "slip.png", mimeType: "image/png", buffer: await slip() });
  await button(page, "Send for approval").click();
  await expect(page.getByRole("heading", { name: "We are checking your payment" })).toBeVisible();
  const receipt = await page.getByRole("link", { name: "Bank slip" }).getAttribute("href");
  expect(await page.evaluate(async (url) => (await fetch(url)).status, receipt!)).toBe(200);
  expect(await stranger.evaluate(async (url) => (await fetch(url)).status, receipt!)).toBe(404);
  expect(await signedOut.evaluate(async (url) => (await fetch(url)).status, receipt!)).toBe(401);
  expect(await page.evaluate(async (url) => (await fetch(url, { method: "POST" })).status, `/api/events/${id}/publish`)).toBe(403);

  // Admin rejects with a reason, the customer sends it again, admin approves.
  const review = async () => {
    await admin.goto("/admin/orders");
    await admin.getByRole("link", { name: /Amaya & Ravi/ }).click();
    await expect.poll(() => admin.locator("img[alt^='Bank slip']").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(600);
  };
  await review();
  await button(admin, "Reject").click();
  await admin.getByLabel("Why can't you accept it?").fill("The transfer has not arrived");
  await button(admin, "Reject payment").click();
  await expect(admin.getByText("Reason: The transfer has not arrived")).toBeVisible();
  await page.goto("/app");
  await expect(page.getByText("The transfer has not arrived")).toBeVisible();
  await page.getByRole("link", { name: "Send a new bank slip" }).click();
  await expect(page.getByRole("heading", { name: "Essential plan" })).toBeVisible();
  await page.locator("input[type=file]").setInputFiles({ name: "slip.png", mimeType: "image/png", buffer: await slip() });
  await button(page, "Send for approval").click();
  await expect(page.getByRole("heading", { name: "We are checking your payment" })).toBeVisible();
  await review();
  admin.on("dialog", (dialog) => dialog.accept());
  await button(admin, "Approve payment").click();
  await expect(admin.getByText(/Approved by Ama Test/)).toBeVisible();

  // Publish and open the link as a guest.
  await page.goto("/app");
  await expectFitsPhone(page);
  await button(page, "Publish now").click();
  const link = await page.getByRole("link", { name: /\/\/amaya-ravi-\w+\.localhost:3100$/ }).getAttribute("href");
  await expect(page.getByRole("link", { name: "Share on WhatsApp" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Share with guests: Amaya & Ravi, wedding" })).toHaveAttribute("href", `/app/guests?event=${id}`);
  const guest = await (await browser.newContext({ viewport: { width: 360, height: 740 } })).newPage();
  expect((await guest.goto(link!))?.status()).toBe(200);
  await expect(guest).toHaveTitle("Amaya & Ravi: wedding invitation");
  await guest.getByRole("button", { name: /Open invitation/ }).click();
  await expect(guest.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(guest.getByText("Will you join us?")).toHaveCount(0);
  await guest.goto("/invite/" + new URL(link!).hostname.split(".")[0]); // the plain form works as well
  await expect(guest).toHaveTitle("Amaya & Ravi: wedding invitation");
  await guest.goto(link!.replace(".localhost", "x.localhost"));
  await expect(guest.getByRole("heading", { name: "We cannot find this invitation" })).toBeVisible();

  // Admin pages fit a phone too.
  await admin.setViewportSize({ width: 360, height: 740 });
  for (const url of ["/admin", "/admin/orders", "/admin/customers", "/admin/settings"]) {
    await admin.goto(url);
    await expect(admin.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(admin.getByRole("status", { name: "" }).getByText("Loading…")).toHaveCount(0);
    await expectFitsPhone(admin);
  }

  // Sign out, then sign in again.
  await page.goto("/app/account");
  await button(page, "Sign out").click();
  await expect(page).toHaveURL("/");
  await page.goto("/sign-in");
  await field(page, "Email").fill(`ama-${run}@example.com`);
  await field(page, "Password").fill("not the password");
  await button(page, "Sign in").click();
  await expect(page.getByText("The email or password is not right.")).toBeVisible();
  await field(page, "Password").fill(PASSWORD);
  await button(page, "Sign in").click();
  await expect(page.getByRole("heading", { name: "Hello, Ama Test" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("Home changes with the plan, and keeps what was already made", async ({ page, browser }) => {
  test.setTimeout(60_000);
  const run = Date.now().toString(36);
  await signUp(page, `spaces-${run}@example.com`);
  await expect(page.getByText("This plan has a space for your homecoming too.")).toBeVisible();
  await page.goto("/app");
  await changePlan(page, "Essential");
  await expect(button(page, "Create the homecoming")).toHaveCount(0);
  await changePlan(page, "Complete");
  await page.screenshot({ path: "screenshots/phone-two-spaces.jpg", type: "jpeg", fullPage: true });
  await button(page, "Create the homecoming").click();
  await expectFitsPhone(page);
  await button(page, "Add the homecoming").click();
  await expect(page.getByText("Choose the homecoming date.")).toBeVisible();
  await field(page, "Date of the homecoming").fill("2028-03-12");
  await field(page, "Venue of the homecoming").fill("Family Home");
  await button(page, "Add the homecoming").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Edit Ama & Ravi, homecoming" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Edit Ama & Ravi, wedding" })).toBeVisible();
  await expectFitsPhone(page);
  // Two phones, one swipe apart.
  const middle = (type: string) => page.getByRole("region", { name: "Your websites" }).getByRole("listitem").filter({ has: page.getByRole("link", { name: `Edit Ama & Ravi, ${type}` }) }).evaluate((item) => { const box = item.getBoundingClientRect(); return Math.round(box.left + box.width / 2); });
  const which = page.getByRole("group", { name: "Which website" });
  await which.getByRole("button", { name: "Wedding" }).click();
  await expect.poll(() => middle("wedding")).toBe(180); // in the middle of the screen
  await which.getByRole("button", { name: "Homecoming" }).click();
  await expect.poll(() => middle("homecoming")).toBe(180);
  await expect(which.getByRole("button", { name: "Homecoming" })).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: "screenshots/phone-two-websites.jpg", type: "jpeg" });
  await changePlan(page, "Essential");
  // What the plan does not pay for moves to its own place.
  const saved = page.locator("details").filter({ hasText: "Saved from before", visible: true });
  await saved.locator("summary").click();
  const websites = page.getByRole("region", { name: "Your websites" });
  await expect(saved.getByText("The Essential plan covers only the wedding.")).toBeVisible();
  await expect(saved.getByRole("link", { name: "Edit Ama & Ravi, homecoming" })).toBeVisible();
  await expect(websites.getByRole("link", { name: /^Edit Ama/ })).toHaveCount(1);
  await page.screenshot({ path: "screenshots/phone-saved.jpg", type: "jpeg", fullPage: true });
  await changePlan(page, "Signature Custom");
  await page.getByRole("region", { name: "Your plan" }).getByText("What you get").click();
  await expect(page.getByRole("region", { name: "Your plan" }).getByRole("listitem")).toContainText(["A new design for your wedding", "A different design for your homecoming", "Wedding website", "Homecoming website", "Guest gallery, free"]);
  if (!(await saved.evaluate((el: HTMLDetailsElement) => el.open))) await saved.locator("summary").click();
  // Our team makes the design, so there is nothing to edit. The phones wait for the new designs.
  await expect(websites.getByText("Your new design will appear here")).toHaveCount(2);
  await expect(page.getByRole("link", { name: /^Edit/ })).toHaveCount(0);
  await expect(websites.locator("iframe")).toHaveCount(0);
  await expect(saved.getByText("Araliya")).toHaveCount(2);
  await expect(websites.getByText("Araliya")).toHaveCount(0);
  await expectFitsPhone(page);
  await page.screenshot({ path: "screenshots/phone-custom-space.jpg", type: "jpeg", fullPage: true });
  // A different design, and its own project, for each.
  const one = (name: string) => websites.getByRole("listitem").filter({ has: page.getByRole("heading", { name, exact: true }) });
  await expect(one("Wedding").getByRole("button", { name: "Tell us your idea" })).toBeVisible();
  const homecoming = one("Homecoming");
  await homecoming.getByRole("button", { name: "Tell us your idea" }).click();
  await field(page, "Your idea for the wedding").fill(`Blue lotus ${run}`);
  await field(page, "Your idea for the homecoming (optional)").fill(`Gold lamps ${run}`);
  await button(page, "Send my idea").click();
  await expect(page.getByRole("heading", { name: "Your wedding design", level: 1 })).toBeVisible();
  await expect(page.getByText(`Blue lotus ${run}`)).toBeVisible();
  await page.getByRole("link", { name: "Homecoming design" }).click();
  await expect(page.getByRole("heading", { name: "Your homecoming design", level: 1 })).toBeVisible();
  await expect(page.getByText(`Gold lamps ${run}`).filter({ visible: true })).toBeVisible();
  await expectFitsPhone(page);
  await page.goto("/app");
  await expect(homecoming.getByText("We have your idea. We will contact you soon.")).toBeVisible();
  await expectFitsPhone(page);
  const admin = await newAdmin(browser, `spaces-admin-${run}@example.com`);
  await admin.setViewportSize({ width: 360, height: 740 });
  // Only the details can be changed. The editor leads to the design.
  await page.getByRole("link", { name: "Names, date and venue: Ama & Ravi, homecoming" }).click();
  await expect(page).toHaveURL(/\/app\/details\/[a-f0-9]{24}$/);
  const homecomingId = page.url().split("/").pop();
  await expect(page.getByRole("heading", { name: "Your details" })).toBeVisible();
  await openParts(page);
  for (const name of ["Design", "Font"]) await expect(page.getByRole("button", { name, exact: true })).toHaveCount(0);
  await field(page, "Venue").fill("Garden House");
  await expectFitsPhone(page);
  await page.screenshot({ path: "screenshots/phone-details.jpg", type: "jpeg", fullPage: true });
  await button(page, "Done").click();
  await expect(page).toHaveURL(/\/app\?event=/);
  await page.goto(`/app/studio/${homecomingId}`);
  await expect(page).toHaveURL(new RegExp(`/app/design/${homecomingId}$`));
  await page.goto(`/app/details/${homecomingId}`);
  await openParts(page);
  await expect(field(page, "Venue")).toHaveValue("Garden House");
  await admin.goto(`/admin/designs/${homecomingId}`);
  await expect(admin.getByRole("heading", { name: "This plan has 2 projects" })).toBeVisible();
  await expect(admin.getByText(`Gold lamps ${run}`).first()).toBeVisible();
  await expectFitsPhone(admin);
  await admin.getByRole("link", { name: "Wedding design" }).click();
  await expect(admin.getByRole("link", { name: "Wedding design" })).toHaveAttribute("aria-current", "page");
  await expect(admin.getByText(`Blue lotus ${run}`).first()).toBeVisible();
  await admin.goto("/admin/designs");
  await expect(admin.getByText("Project 1 of 2").first()).toBeVisible();
  await expect(admin.getByText("Project 2 of 2").first()).toBeVisible();
  await expectFitsPhone(admin);
  await page.goto("/app");
  await expect(homecoming).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.screenshot({ path: "screenshots/computer-custom-space.jpg", type: "jpeg", fullPage: true });
  await page.setViewportSize({ width: 360, height: 740 });
  // Not paid yet, so they can go back to a ready-made design, and then the editor is there again.
  await changePlan(page, "Complete");
  await expect(page.getByRole("link", { name: "Edit Ama & Ravi, wedding" })).toBeVisible();
});

test("the Complete plan has one payment and one publish button for both invitations", async ({ page, browser }) => {
  test.setTimeout(90_000); // two people sign up, and the home page has live previews
  const run = Date.now().toString(36);
  const id = await signUp(page, `both-${run}@example.com`);
  const admin = await newAdmin(browser, `both-admin-${run}@example.com`);
  const db = await mongoose.createConnection("mongodb://127.0.0.1:27028/celora").asPromise();
  await db.collection("settings").updateOne({ key: "site" }, { $setOnInsert: { bank: { bankName: "Test Bank", branch: "Test Branch", accountName: "Test Account", accountNumber: "0000000000" } } }, { upsert: true });

  await page.goto(`/app/pay/${id}`);
  await expect(page.getByRole("heading", { name: "Complete plan" })).toBeVisible();
  await page.locator("input[type=file]").setInputFiles({ name: "slip.png", mimeType: "image/png", buffer: await slip() });
  await button(page, "Send for approval").click();
  await expect(page.getByText("Choose the homecoming date.")).toBeVisible();
  await page.getByRole("radio", { name: /I can add it later/ }).check();
  await expect(field(page, "Date of the homecoming")).toHaveCount(0);
  await page.getByRole("radio", { name: "A new homecoming invitation" }).check();
  await field(page, "Date of the homecoming").fill("2028-03-12");
  await field(page, "Venue of the homecoming").fill("Family Home");
  const card = (await page.locator("form").filter({ visible: true }).boundingBox())!;
  expect(Math.abs(card.x - (page.viewportSize()!.width - card.x - card.width))).toBeLessThan(2); // same margin on both sides
  for (const option of await page.locator("form fieldset label").filter({ visible: true }).all()) {
    const box = (await option.boundingBox())!;
    expect(box.x + box.width).toBeLessThan(card.x + card.width - 15); // stays inside the card's padding
  }
  await expectFitsPhone(page);
  await button(page, "Send for approval").click();
  await expect(page.getByRole("heading", { name: "We are checking your payment" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "One payment, both invitations" })).toBeVisible();

  const order = await db.collection("orders").findOne({ eventId: new mongoose.Types.ObjectId(id) });
  await db.close();
  await admin.goto(`/admin/orders/${order!._id}`);
  await expect(admin.getByText("Ama & Ravi, wedding and homecoming")).toBeVisible();
  admin.on("dialog", (dialog) => dialog.accept());
  await button(admin, "Approve payment").click();
  await expect(admin.getByText(/Approved by/)).toBeVisible();

  await page.goto("/app");
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(1);
  await expect(button(page, /^Publish/)).toHaveCount(1);
  await expectFitsPhone(page);
  // With a slow connection the button keeps saying "Publishing…" until the links are there.
  const isRefresh = (url: URL) => url.pathname === "/app" && url.searchParams.has("_rsc");
  await page.route(isRefresh, async (route) => { await new Promise((done) => setTimeout(done, 1500)); await route.continue(); });
  const published = page.waitForResponse(/\/publish$/);
  await button(page, "Publish both invitations").click();
  await published;
  await page.waitForTimeout(500);
  await expect(button(page, "Publishing…")).toBeDisabled({ timeout: 100 });
  await expect(page.getByRole("link", { name: /\/\/ama-ravi-\w+\.localhost:3100$/ })).toHaveCount(2);
  await expect(page.getByText("Both invitations are live.")).toBeVisible();
  await page.unrouteAll({ behavior: "wait" });

  // Choose the name in the link. A taken name is refused, with free ideas.
  const old = (await page.getByRole("link", { name: /\/\/ama-ravi-/ }).first().getAttribute("href"))!;
  await button(page, "Edit the link for Ama & Ravi, wedding").click();
  await field(page, "Name in your link").fill(`Ama Ravi ${run}`);
  await expect(page.getByText(`http://ama-ravi-${run}.localhost:3100`)).toBeVisible();
  await expect(page.getByText("Available", { exact: true })).toBeVisible();
  await expectFitsPhone(page);
  await button(page, "Save link").click();
  await expect(page.getByRole("link", { name: `http://ama-ravi-${run}.localhost:3100` })).toBeVisible();
  await button(page, "Edit the link for Ama & Ravi, homecoming").click();
  await field(page, "Name in your link").fill(`ama-ravi-${run}`);
  await expect(page.getByText("This name is not available.")).toBeVisible();
  await expect(button(page, "Save link")).toBeDisabled();
  await button(page, "ama-ravi-homecoming").first().click();
  await expect(page.getByText("Available", { exact: true })).toBeVisible();
  const guest = await (await browser.newContext()).newPage();
  for (const link of [`http://ama-ravi-${run}.localhost:3100`, old]) {
    await guest.goto(link);
    await expect(guest).toHaveTitle("Ama & Ravi: wedding invitation");
    await guest.getByRole("button", { name: /Open invitation/ }).click();
    await expect(guest.getByRole("heading", { level: 1 })).toBeVisible();
  }
});

test("changes from another website are refused", async ({ request }) => {
  const response = await request.post("/api/auth/sign-in", { data: { email: "a@example.com", password: "x" }, headers: { origin: "https://evil.example" } });
  expect(response.status()).toBe(403);
});
