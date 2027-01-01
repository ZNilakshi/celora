import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { strToU8, zipSync } from "fflate";
import { approvePlan, button, expectFitsPhone, field, newAdmin, PASSWORD, signUp, slip } from "./helpers";

const run = Date.now().toString(36);
const phone = { viewport: { width: 360, height: 740 }, hasTouch: true };
const heading = (page: Page, name: string | RegExp) => page.getByRole("heading", { name }).filter({ visible: true });
function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error" && !/Failed to load resource/.test(message.text())) errors.push(message.text()); });
  return errors;
}

/** The parts of a small .xlsx file, with shared text, a number and text inside a cell, as Excel writes them. */
function excelFile() {
  const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
  return Buffer.from(zipSync({
    "xl/workbook.xml": strToU8(`<workbook ${ns} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Guests" sheetId="7" r:id="rId3"/></sheets></workbook>`),
    "xl/_rels/workbook.xml.rels": strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId3" Target="worksheets/sheet7.xml"/></Relationships>'),
    "xl/sharedStrings.xml": strToU8(`<sst ${ns}><si><t>Name</t></si><si><t>Mobile</t></si><si><t>Seats</t></si><si><r><t>Kamala </t></r><r><t>Silva</t></r></si></sst>`),
    "xl/worksheets/sheet7.xml": strToU8(`<worksheet ${ns}><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="D1" t="s"><v>2</v></c></row><row r="2"><c r="A2" t="s"><v>3</v></c><c r="B2"><v>771234567</v></c><c r="D2"><v>3</v></c></row><row r="3"><c r="A3" t="inlineStr"><is><t>සුනිල්</t></is></c><c r="D3"><v>1</v></c></row><row r="4"><c r="B4"><v>1</v></c></row></sheetData></worksheet>`),
  }));
}

test("guests: add, import, send, reply, seat and share photos", async ({ page, browser }) => {
  test.setTimeout(150_000); // the longest way through the site, with two guests
  const errors = collectErrors(page);
  const id = await signUp(page, `guests-${run}@example.com`);
  await approvePlan(page, id);

  // Type names. A bad phone number is caught before anything is sent.
  await page.goto("/app/guests");
  await expect(page.getByText("Their private links open after the invitation is published.")).toBeVisible();
  await page.getByRole("link", { name: "Add guests" }).click();
  await field(page, "Guest 1").fill("Nimal Perera");
  await field(page, "Phone").first().fill("077 12");
  await page.getByLabel("Homecoming").check();
  await field(page, "Guest 2").fill("Table Hog");
  await field(page, "Seats").nth(1).fill("4");
  await button(page, "Add 2 guests").click();
  await expect(page.getByText("Enter the full number")).toBeVisible();
  await field(page, "Phone").first().fill("077 000 1111");
  await expectFitsPhone(page);
  await button(page, "Add 2 guests").click();
  await expect(page.getByText("2 guests added")).toBeVisible();

  // Import an Excel file, then the same file again: duplicates wait for a decision.
  await button(page, "Import a file").click();
  const xlsx = { name: "guests.xlsx", mimeType: "application/octet-stream", buffer: excelFile() };
  await page.locator("input[type=file]").setInputFiles(xlsx);
  await expect(page.getByText("Row 4: The name is missing.")).toBeVisible();
  await expect(page.getByText("+94771234567, 3 seats")).toBeVisible();
  await page.getByLabel("Homecoming").uncheck();
  await expectFitsPhone(page);
  await button(page, "Add 2 guests").click();
  await expect(page.getByText("2 guests added")).toBeVisible();
  await page.locator("input[type=file]").setInputFiles(xlsx);
  await button(page, "Add 2 guests").click();
  await expect(page.getByText(/we did not add them: Kamala Silva, සුනිල්/)).toBeVisible();

  // Publish, then send a private link.
  await page.goto("/app");
  await expect(page.getByText(/4 invitations, 0 people coming, 4 still to reply/)).toBeVisible();
  await expectFitsPhone(page);
  await button(page, "Publish both invitations").click();
  await expect(page.getByText("Both invitations are live.")).toBeVisible();
  await page.getByRole("link", { name: "Share with guests: Ama & Ravi, wedding" }).click();
  const send = page.getByRole("link", { name: "Send to Nimal Perera on WhatsApp" });
  const message = new URL((await send.getAttribute("href"))!);
  expect(message.pathname).toBe("/94770001111");
  expect(message.searchParams.get("text")).toMatch(/^Dear Nimal Perera,\nAma & Ravi would love[^\n]*\nhttp:\/\/ama-ravi-\w+\.localhost:3100\/i\/nimal-perera-[a-z2-9]{12}$/);
  const link = message.searchParams.get("text")!.split("\n").at(-1)!;
  const kamala = new URL((await page.getByRole("link", { name: "Send to Kamala Silva on WhatsApp" }).getAttribute("href"))!).searchParams.get("text")!.split("\n").at(-1)!;
  await field(page, "Search by name or phone").fill("kamala");
  await expect(page.getByText("1 of 4 invitations")).toBeVisible();
  await expect(send).toHaveCount(0);
  await field(page, "Search by name or phone").fill("");
  await button(page, "Filter").click();
  await page.getByRole("group", { name: "Reply" }).getByRole("button", { name: "Accepted" }).click();
  await button(page, "Show 0 guests").click();
  await expect(page.getByText("No guest matches.")).toBeVisible();
  await button(page, "Filter (1)").click();
  await button(page, "Clear all").click();
  await button(page, "Show 4 guests").click();
  await expectFitsPhone(page);

  // The guest opens it, sees their name, replies, and finds the homecoming.
  const guest = await (await browser.newContext(phone)).newPage();
  const guestErrors = collectErrors(guest);
  await guest.goto(link);
  await expect(guest).toHaveTitle("Ama & Ravi: wedding invitation");
  await guest.getByRole("button", { name: /Nimal Perera[^]*Open invitation/ }).click();
  await guest.getByRole("radio", { name: "Yes, I'll be there" }).check();
  await guest.getByLabel("Names of those coming (optional) 1").fill("Nimal");
  await guest.getByLabel("A message for the hosts (optional)").fill("Congratulations!");
  await expectFitsPhone(guest);
  await button(guest, "Send reply").click();
  await expect(guest.getByText("Thank you. Your reply is saved.")).toBeVisible();
  // The guest sees what they entered. The host's open page shows it after they come back to it.
  await expect(guest.getByText("Nimal", { exact: true })).toBeVisible();
  await expect(guest.getByText("“Congratulations!”")).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  const card = page.getByRole("listitem").filter({ has: heading(page, "Nimal Perera") });
  await expect(card.getByText("Names: Nimal", { exact: true })).toBeVisible();
  await expect(card.getByText("Message: “Congratulations!”")).toBeVisible();
  await expectFitsPhone(page);
  await expect(guest.getByText("Your table")).toHaveCount(0);
  await guest.locator("input[type=file]").setInputFiles([{ name: "party.png", mimeType: "image/png", buffer: await slip() }, { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("not a photo") }]);
  await expect(guest.getByText("Thank you. Your files were sent.")).toBeVisible();
  await expect(guest.getByText("notes.txt could not be read.")).toBeVisible();
  await expect(guest.getByText("Waiting for the hosts")).toBeVisible();
  await guest.getByRole("link", { name: "Open the invitation" }).click();
  await expect(guest).toHaveTitle("Ama & Ravi: homecoming invitation");
  await guest.goto(link);
  await guest.getByRole("button", { name: /Open invitation/ }).click();
  await expect(guest.getByText("Yes, I'll be there (2 people)")).toBeVisible();
  await expect(guest.getByText("“Congratulations!”")).toBeVisible();

  // The host sees the reply and records one from a phone call.
  await page.goto("/app/guests/replies");
  await expect(page.getByText("2 people are coming")).toBeVisible();
  await expect(page.getByText("Names: Nimal", { exact: true })).toBeVisible();
  await expect(page.getByText("Message: “Congratulations!”")).toBeVisible();
  await button(page, "Record a reply for Kamala Silva").click();
  await page.getByLabel("How many are coming?").selectOption("2");
  await button(page, "Save reply").click();
  await expect(page.getByText("4 people are coming")).toBeVisible();
  await expectFitsPhone(page);

  // Tables: tap guest, tap table. A full table refuses.
  await page.goto("/app/guests/tables");
  await field(page, "Tables").fill("2");
  await field(page, "Seats at each").fill("4");
  await page.getByText("Empty hall").click();
  await expectFitsPhone(page);
  await button(page, "Use this design").click();
  await button(page, /^List$/).click();
  await expect(heading(page, "Table 2")).toBeVisible();
  await page.getByRole("button", { name: /^Nimal Perera/ }).click();
  await button(page, "Seat Nimal Perera at Table 1").click();
  await expect(page.getByText("2 of 4 seats taken")).toBeVisible();
  await page.getByRole("button", { name: /^Table Hog/ }).click();
  await button(page, "Seat Table Hog at Table 1").click();
  await expect(page.getByText("Table Hog needs 4 seats, but Table 1 has 2 left.")).toBeVisible();
  await button(page, "Seat Table Hog at Table 2").click();
  await expect(page.getByText("4 of 4 seats taken")).toBeVisible();
  await page.getByRole("button", { name: /^Kamala Silva/ }).dragTo(page.getByRole("listitem").filter({ has: heading(page, "Table 1") }));
  await expect(page.getByText("4 of 4 seats taken")).toHaveCount(2);
  await expectFitsPhone(page);
  await button(page, "Floor plan").click();
  await button(page, "Show at 100%").click();
  const table = page.getByRole("button", { name: /^Table 2, 4 of 4/ });
  const before = (await table.boundingBox())!;
  await table.focus();
  await page.keyboard.press("ArrowDown");
  await expect.poll(async () => (await table.boundingBox())!.y - before.y).toBe(16);
  await expectFitsPhone(page);
  await button(page, "Show tables to guests").click();
  await expect(heading(page, "Guests can see their table")).toBeVisible();
  await page.getByRole("link", { name: "Print or PDF" }).click();
  await expect(page.getByRole("img", { name: "Floor plan" })).toBeVisible();
  await expect(heading(page, "By guest")).toBeVisible();
  await expectFitsPhone(page);
  expect((await page.pdf({ format: "A4" })).length).toBeGreaterThan(5000);
  const csv = await page.evaluate(async (url) => (await fetch(url)).text(), `/api/events/${id}/guests`);
  expect(csv).toContain("Nimal Perera,94770001111,2,Both sides,Family,Accepted,2,Nimal,,Congratulations!,Table 1,No,http://ama-ravi-");

  // Photos wait for the host, then other guests can see them.
  const second = await (await browser.newContext(phone)).newPage();
  await second.goto(kamala);
  await second.getByRole("button", { name: /Open invitation/ }).click();
  await expect(second.getByRole("heading", { name: "Your table" })).toBeVisible();
  await expect(second.getByText("Table 1", { exact: true })).toBeVisible();
  await expect(second.getByText("Table 2")).toHaveCount(0);
  await expect(second.getByAltText("Shared by Nimal Perera")).toHaveCount(0);
  await page.goto("/app/guests/gallery");
  await expect.poll(() => page.getByAltText("photo from Nimal Perera").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(600);
  await expectFitsPhone(page);
  // Phones ask for videos in parts.
  const file = (await page.getByAltText("photo from Nimal Perera").getAttribute("src"))!;
  expect(await page.evaluate(async (url) => { const part = await fetch(url, { headers: { Range: "bytes=0-9" } }); return [part.status, (await part.arrayBuffer()).byteLength]; }, file)).toEqual([206, 10]);
  await button(page, "Show the photo from Nimal Perera").click();
  await expect(page.getByText("Nothing is waiting for you.")).toBeVisible();
  const [zip] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download all" }).click()]);
  expect((await readFile((await zip.path())!)).subarray(0, 2).toString()).toBe("PK");
  await second.reload();
  await second.getByRole("button", { name: /Open invitation/ }).click();
  await expect(second.getByAltText("Shared by Nimal Perera")).toBeVisible();
  await expectFitsPhone(second);

  // Rename a guest's link. The link that was sent still opens.
  await page.goto("/app/guests");
  await button(page, "Edit the link for Nimal Perera").click();
  await page.getByLabel("Name in the link for Nimal Perera").fill("Uncle Nimal");
  await expectFitsPhone(page);
  await button(page, "Save link").click();
  const renamed = page.getByRole("link", { name: /\/i\/uncle-nimal-[a-z2-9]{12}$/ });
  await expect(renamed).toBeVisible();
  const newLink = (await renamed.getAttribute("href"))!;
  for (const address of [newLink, link]) {
    await guest.goto(address);
    await expect(guest).toHaveTitle("Ama & Ravi: wedding invitation");
  }

  // Switch a link off.
  page.on("dialog", (dialog) => dialog.accept());
  await button(page, "Edit Nimal Perera").click();
  await expectFitsPhone(page);
  await button(page, "Switch off the link").click();
  await expect(page.getByText("The link is switched off.")).toBeVisible();
  for (const address of [newLink, link]) {
    await guest.goto(address);
    await expect(guest.getByRole("heading", { name: "We cannot find this invitation" })).toBeVisible();
  }
  expect([...errors, ...guestErrors]).toEqual([]);
});

test("planner: checklist, budget, vendors and drinks work together", async ({ page }) => {
  test.setTimeout(60_000);
  const errors = collectErrors(page);
  await signUp(page, `planner-${run}@example.com`);
  await page.goto("/app/planner");
  await button(page, "Use the ready list").click();
  await expect(page.getByText(/^0 of \d+ tasks done$/)).toBeVisible();
  await page.getByRole("checkbox", { name: /Agree on a total budget/ }).check();
  await expect(page.getByText(/^1 of \d+ tasks done$/)).toBeVisible();
  await button(page, "Add your own task").click();
  await field(page, "Task").fill("Call the priest");
  await button(page, "Save task").click();
  await expect(page.getByText("Choose a date")).toBeVisible();
  await field(page, "Do it by").fill("2020-01-01");
  await button(page, "Save task").click();
  await expect(heading(page, "Late")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /Call the priest/ })).toBeVisible();
  await expectFitsPhone(page);

  await page.getByRole("link", { name: "Vendors" }).click();
  await button(page, "Add a vendor").click();
  await field(page, "Business name").fill("Test Florist");
  await field(page, "Category").selectOption("Flowers and decorations");
  await field(page, "Phone (optional)").fill("0770002222");
  await field(page, "Cost (Rs.)").fill("80000");
  await field(page, "Paid (Rs.)").fill("30000");
  await expectFitsPhone(page);
  await button(page, "Save vendor").click();
  await expect(page.getByText("Rs. 50,000 still to pay")).toBeVisible();
  await expect(page.getByRole("link", { name: "Call Test Florist" })).toHaveAttribute("href", "tel:+94770002222");

  await page.getByRole("link", { name: "Drinks", exact: true }).click();
  await field(page, "Guests who drink").fill("50");
  for (const [index, price] of ["5000", "600", "4000"].entries()) await field(page, "Price (Rs.)").nth(index).fill(price);
  await expect(page.locator("output")).toHaveText("Rs. 75,000");
  await field(page, "Share %").first().fill("60");
  await expect(page.getByText("The shares add up to 110%.")).toBeVisible();
  await expect(button(page, "Save and add to budget")).toBeDisabled();
  await field(page, "Share %").first().fill("50");
  await expectFitsPhone(page);
  await button(page, "Save and add to budget").click();
  await expect(page.getByText("Saved, and your budget is updated.")).toBeVisible();

  await page.getByRole("link", { name: "Budget", exact: true }).click();
  await button(page, "Set your budget").click();
  await field(page, "Total budget (Rs.)").fill("100000");
  await button(page, "Save budget").click();
  await expect(page.getByText("Rs. 55,000 over your budget")).toBeVisible();
  await button(page, "Add a cost").click();
  await field(page, "What is it for?").fill("Hall");
  await field(page, "Estimated (Rs.)").fill("100");
  await button(page, "Save cost").click();
  await expect(page.getByText("Rs. 55,100 over your budget")).toBeVisible();
  await expectFitsPhone(page);
  expect(errors).toEqual([]);
});

test("a family member helps with guests and planning only; help, tour and messages work", async ({ page, browser }) => {
  test.setTimeout(75_000);
  const errors = collectErrors(page);
  const id = await signUp(page, `owner-${run}@example.com`);

  // The tour visits each page.
  await page.goto("/app");
  await page.getByRole("link", { name: "Take the tour" }).click();
  for (const title of ["This is Home", "Studio", "Guests", "Replies", "Tables", "Planner"]) {
    await expect(page.getByRole("complementary", { name: "Tour" }).getByRole("heading", { name: title })).toBeVisible();
    await page.getByRole("complementary", { name: "Tour" }).getByRole("button", { name: "Next", exact: true }).click();
  }
  await expectFitsPhone(page);
  await button(page, "Finish").click();
  await expect(page).toHaveURL(/\/app$/);
  await page.reload();
  await expect(heading(page, "Ama & Ravi")).toBeVisible();
  await expect(page.getByRole("link", { name: "Take the tour" })).toHaveCount(0);

  await page.goto("/app/members");
  await field(page, "Name of your partner or family member").fill("Sister");
  await button(page, "Make an invitation link").click();
  const link = (await page.getByText(/^http:\/\/localhost:3100\/join#/).textContent())!;
  await expectFitsPhone(page);

  const helper = await (await browser.newContext(phone)).newPage();
  await helper.goto(link);
  await field(helper, "Your name").fill("Sister Test");
  await field(helper, "Phone").fill("0770003333");
  await field(helper, "Email").fill(`sister-${run}@example.com`);
  await field(helper, "Password").fill(PASSWORD);
  await expectFitsPhone(helper);
  await button(helper, "Join and help").click();
  await expect(helper.getByRole("heading", { name: "Events you help with" })).toBeVisible({ timeout: 20_000 }); // joining is slow on a busy computer
  await expectFitsPhone(helper);
  await helper.getByRole("link", { name: "Guests" }).first().click();
  await helper.getByRole("link", { name: "Add guests" }).click();
  await field(helper, "Guest 1").fill("Aunty");
  await button(helper, "Add 1 guest").click();
  await expect(helper.getByText("1 guest added")).toBeVisible();
  for (const url of [`/app/pay/${id}`, `/app/studio/${id}`]) {
    await helper.goto(url);
    await expect(helper.getByText("This page is not here")).toBeVisible();
  }
  await page.goto("/app/guests");
  await expect(heading(page, "Aunty")).toBeVisible();
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto("/app/members");
  await expect(page.getByText("Joined")).toBeVisible();
  await button(page, "Remove Sister").click();
  await expect(page.getByText("Joined")).toHaveCount(0);
  await helper.goto(`/app/guests?event=${id}`);
  await expect(heading(helper, "Aunty")).toHaveCount(0);

  await page.goto("/app/help");
  await page.getByText("Arrange tables").click();
  await expect(page.getByText("Choose a hall design. Tables, poruwa, buffet and more are placed for you.")).toBeVisible();
  await field(page, "Your message").fill(`Please help ${run}`);
  await expectFitsPhone(page);
  await button(page, "Send message").click();
  await expect(page.getByText("Your message is sent")).toBeVisible();
  const admin = await newAdmin(browser, `help-admin-${run}@example.com`);
  await admin.setViewportSize(phone.viewport);
  await admin.goto("/admin/messages");
  await expect(admin.getByText(`Please help ${run}`)).toBeVisible();
  await expectFitsPhone(admin);
  await admin.getByRole("listitem").filter({ hasText: run }).getByRole("button", { name: "Mark as answered" }).click();
  await expect(admin.getByText("Answered", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("a visitor sends a design idea and the admin sees it", async ({ browser }) => {
  test.setTimeout(45_000);
  const run = Date.now();
  const page = await (await browser.newContext(phone)).newPage();
  const errors = collectErrors(page);
  await page.goto("/designs/all");
  await expect(button(page, "Tell us your idea")).toBeVisible();
  await page.goto("/plans");
  // Each plan has one button: a customized plan asks for the idea, the others start at once.
  await expect(page.getByRole("link", { name: /^Start with/ })).toHaveText(["Start free", "Start free"]);
  await expect(button(page, /^Tell us your idea for/)).toHaveCount(1);
  await button(page, "Birthday").click();
  await expect(page.getByRole("link", { name: /^Start with/ })).toHaveCount(1);
  await expect(button(page, /^Tell us your idea for/)).toHaveCount(1);
  await button(page, "Wedding and homecoming").click();
  await button(page, "Tell us your idea for Signature Custom").click();
  await button(page, "Send my idea").click();
  await expect(page.getByText("Write a few words about your idea")).toBeVisible();
  await field(page, "Your name").fill("Nadee Test");
  await field(page, "Your idea for the wedding").fill(`Blue lotus and gold ${run}`);
  await field(page, "Your idea for the homecoming (optional)").fill("Lamps and jasmine");
  // Another kind of plan has one idea.
  await expect(field(page, "Your idea")).toHaveCount(0);
  await expectFitsPhone(page);
  await page.screenshot({ path: "screenshots/phone-idea.jpg", type: "jpeg" });
  await field(page, "Phone number").fill("077 000 0009");
  await button(page, "Send my idea").click();
  await expect(page.getByText("We will contact you soon on 077 000 0009.")).toBeVisible();
  await button(page, "Done").click();
  await page.getByRole("listitem").filter({ hasText: "Signature Custom" }).screenshot({ path: "screenshots/phone-signature.jpg", type: "jpeg" });
  expect(errors).toEqual([]);

  const admin = await newAdmin(browser, `idea-admin-${run}@example.com`);
  await admin.setViewportSize(phone.viewport);
  await admin.goto("/admin/messages");
  const message = admin.getByRole("listitem").filter({ hasText: String(run) });
  await expect(message.getByRole("heading", { name: "Signature Custom design idea" })).toBeVisible();
  await expect(message.getByText(/Nadee Test, \+94770000009/)).toBeVisible();
  await expect(message.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:+94770000009");
  await expectFitsPhone(admin);
});

test("a ready budget and the vendors a wedding needs, each counted once", async ({ page }) => {
  test.setTimeout(60_000);
  const errors = collectErrors(page);
  await signUp(page, `ready-${run}@example.com`);
  await page.goto("/app/planner/budget");
  await button(page, "Rs. 3,000,000").click();
  await expect(page.getByRole("region", { name: "Ready budget" }).getByText("Rs. 1,350,000")).toBeVisible(); // the hall, 45%
  await expectFitsPhone(page);
  await button(page, "Use this budget").click();
  await expect(page.getByText("Rs. 0 left to plan")).toBeVisible();
  await expect(page.getByRole("region", { name: "Ready budget" })).toHaveCount(0);

  await page.getByRole("link", { name: "Vendors" }).click();
  await expect(page.getByText("0 of 11 found.")).toBeVisible();
  await expectFitsPhone(page);
  await button(page, "Add: Hall and food").click();
  await expect(field(page, "Business name")).toHaveValue("Lake Hall"); // from the invitation
  await field(page, "Cost (Rs.)").fill("1000000");
  await expectFitsPhone(page);
  await button(page, "Save vendor").click();
  await expect(page.getByText("1 of 11 found.")).toBeVisible();
  await expect(button(page, "Add: Hall and food")).toHaveCount(0);

  // Their price takes the place of the estimate.
  await page.getByRole("link", { name: "Budget", exact: true }).click();
  await expect(page.getByText("Rs. 350,000 left to plan")).toBeVisible();
  await expect(page.getByText("Lake Hall: Rs. 1,000,000, paid Rs. 0")).toBeVisible();
  await expectFitsPhone(page);
  expect(errors).toEqual([]);
});
