import { expect, test } from "@playwright/test";
import { expectFitsPhone } from "./helpers";

const sitePages = ["/sign-in", "/forgot", "/reset", "/", "/designs", "/designs/wedding", "/designs/both", "/designs/all", "/albums", "/albums/request", "/albums/wedding", "/albums/wedding-pre-shoot", "/albums/newborn", "/albums/pregnancy", "/album-preview/wedding", "/album-preview/wedding-pre-shoot", "/album-preview/newborn", "/album-preview/pregnancy", "/plans", "/terms", "/privacy", "/refunds", "/sign-up", "/design-system"];
const samples = ["poruwa-gold", "araliya", "nil-manel"].flatMap((name) => ["en", "si", "ta"].map((lang) => `/preview/wedding/${name}/${lang}`))
  .concat(["birthday/sarungal", "birthday/rae-eliya", "corporate/meridian", "corporate/sandhya", "baby-shower/punchi-ali", "baby-shower/sihina", "birthday/monara", "corporate/kandukara", "baby-shower/kedella"].map((id) => `/preview/${id}/en`));

for (const url of sitePages) {
  test(`${url} works at 360px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    expect((await page.goto(url))?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expectFitsPhone(page);
    expect(errors).toEqual([]);
  });
}

for (const url of samples) {
  test(`${url} works at 360px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    await page.goto(url);
    await page.locator(".gate button").click();
    await expect(page.locator(".gate")).toBeHidden();
    await expect(page.getByRole("timer")).toBeVisible();
    await expectFitsPhone(page);
    expect(errors).toEqual([]);
  });
}

test("visitor looks through all the designs and previews them without signing in", async ({ page }) => {
  await page.goto("/designs/all");
  await page.waitForLoadState("networkidle");
  const show = page.getByRole("region", { name: "All designs" });
  const names = show.getByRole("listitem").getByRole("heading", { level: 3 });
  await expect(names).toHaveCount(22);
  for (const [kind, designs] of [["Birthday 3", ["Monara", "Rae Eliya", "Sarungal"]], ["Corporate 3", ["Kandukara", "Meridian", "Sandhya"]], ["Baby Shower 3", ["Kedella", "Punchi Ali", "Sihina"]]] as const) {
    await show.getByRole("button", { name: kind }).click();
    await expect(names).toHaveText([...designs]);
  }
  await show.getByRole("button", { name: "Wedding 13" }).click();
  await expect(names).toHaveCount(13);
  await show.getByRole("button", { name: "Preview Beeralu" }).click();
  const phone = page.frameLocator("dialog iframe");
  await phone.getByRole("button", { name: /Open invitation/ }).click();
  await expect(phone.getByRole("heading", { level: 1 })).toContainText("Nethmi");
  await expect(page).toHaveURL("/designs/all");
  await page.getByRole("button", { name: "Close preview" }).click();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await show.getByRole("button", { name: "Preview Araliya" }).click();
  await expect(page.getByRole("dialog", { name: "Araliya preview" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await show.getByRole("button", { name: "Preview Araliya" }).click();
  await phone.getByRole("button", { name: /Open invitation/ }).click();
  await phone.getByRole("heading", { level: 1 }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("a tap on Open invitation counts even before the page is ready", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (/hydrat/i.test(message.text())) errors.push(message.text()); });
  let arrive = () => {};
  const slow = new Promise<void>((done) => { arrive = done; });
  await page.route(/\/_next\/.*\.js/, async (route) => { await slow; await route.continue(); });
  await page.goto("/preview/wedding/araliya/en", { waitUntil: "commit" });
  await page.getByRole("button", { name: /Open invitation/ }).click();
  await expect(page.locator(".gate")).toBeHidden(); // it opens without waiting
  await expect(page.locator("[data-music]")).toHaveAttribute("aria-label", "Play music");
  arrive();
  await expect(page.getByRole("button", { name: "Mute music" })).toBeVisible(); // and then the music starts
  await expect(page.locator(".gate")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("");
  expect(errors).toEqual([]);
});

test("Escape closes a preview that is still loading", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/designs/wedding");
  await page.waitForLoadState("networkidle");
  await page.route("**/*", (route) => route.request().resourceType() === "image" ? new Promise(() => {}) : route.continue()); // its pictures never come
  await page.getByRole("button", { name: "Preview Araliya" }).click();
  const phone = page.frameLocator("dialog iframe");
  await phone.getByRole("button", { name: /Open invitation/ }).click();
  await phone.getByRole("heading", { level: 1 }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.unrouteAll({ behavior: "ignoreErrors" });
});

test("designs stand four in a row on a computer and two on a phone, and every kind has its own page", async ({ page }) => {
  const inFirstRow = (name: string) => page.getByRole("region", { name }).getByRole("listitem").evaluateAll((all) => all.filter((one) => Math.abs(one.getBoundingClientRect().top - all[0].getBoundingClientRect().top) < 2).length);
  const pages = [["wedding", "Wedding designs", 13], ["homecoming", "Homecoming designs", 13], ["both", "Wedding and homecoming designs", 8], ["birthday", "Birthday designs", 4], ["corporate", "Corporate designs", 4], ["baby-shower", "Baby shower designs", 4], ["all", "All designs", 22]] as const;
  for (const [slug, title, count] of pages) {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`/designs/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.locator(".designs-page")).toHaveAttribute("data-look", slug);
    await expect(page.getByRole("region", { name: title }).getByRole("listitem")).toHaveCount(count);
    expect(await inFirstRow(title)).toBe(2);
    await expectFitsPhone(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(await inFirstRow(title)).toBe(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("Both shows pairs: each design opens, and the wedding is made first", async ({ page }) => {
  await page.goto("/designs/both");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Preview Nil Manel for the homecoming" }).click();
  const dialog = page.getByRole("dialog", { name: "Nil Manel preview" });
  await expect(dialog.getByRole("link", { name: "Create with this design" })).toHaveAttribute("href", "/sign-up?template=wedding%2Fnil-manel&event=homecoming");
  await dialog.getByRole("button", { name: "Close preview" }).click();
  await expect(page.getByRole("link", { name: "Start with Araliya" })).toHaveAttribute("href", "/sign-up?template=wedding%2Faraliya");
});

test("the newer wedding designs have every part, and fit a small phone in each language", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const slug of ["beeralu", "gokkola", "ivory-minimal", "midnight", "muhuda", "nelum", "sandakada", "sudu-tulip", "tulip-garden", "tulip-night"]) {
    for (const language of ["en", "si", "ta"]) {
      await page.goto(`/preview/wedding/${slug}/${language}`);
      await page.locator(".gate button").click();
      await expect(page.locator(".gate")).toBeHidden();
      await expectFitsPhone(page);
      if (language !== "en") continue;
      await expect(page.getByRole("heading", { level: 1 })).toContainText(/Nethmi[^]*Kavindu/);
      await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Programme", "Venue", "Our story", "Photos", "Will you join us?", "Questions? Ask us"]);
      await expect(page.getByRole("timer")).toBeVisible();
      await expect(page.getByRole("link", { name: "Google", exact: true })).toBeVisible();
      await expect(page.getByText("Colours to wear")).toBeVisible();
      await expect(page.locator("[data-cover]")).toHaveCount(1);
    }
  }
});

test("Create keeps the chosen design", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // the slides wait for the test
  await page.goto("/designs/wedding");
  await page.getByRole("link", { name: "Create with Araliya" }).click();
  await page.emulateMedia({ reducedMotion: null });
  await expect(page).toHaveURL(/template=wedding%2Faraliya/);
  await expect(page.getByText("Design: Araliya")).toBeVisible();
});

test("the Designs page asks what you are looking for, and each answer shows its own designs", async ({ page }) => {
  test.setTimeout(40_000);
  await page.goto("/");
  await page.getByRole("link", { name: "Choose a design" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What are you looking for?");
  await expect(page.getByRole("region", { name: / designs$/ })).toHaveCount(0);
  const answers = page.getByRole("list", { name: "Kinds of events" }).getByRole("link");
  await expect(answers).toHaveText([/^Wedding13 designs/, /^Homecoming13/, /^Both8 pairs/, /^Birthday3/, /^Corporate3/, /^Baby shower3/, /^Show me all22/]);
  const titles = ["Wedding designs", "Homecoming designs", "Wedding and homecoming designs", "Birthday designs", "Corporate designs", "Baby shower designs", "All designs"];
  for (const [i, title] of titles.entries()) {
    await answers.nth(i).click();
    await expect(page).toHaveURL(/\/designs\/[a-z-]+$/);
    await expect(page.getByRole("region", { name: title })).toBeVisible();
    await page.getByRole("link", { name: "Choose another event" }).click();
    await expect(answers).toHaveCount(7);
  }
  // A homecoming design starts a homecoming invitation.
  await page.goto("/designs/homecoming");
  await page.getByRole("link", { name: "Create with Nil Manel" }).click();
  await expect(page.getByRole("button", { name: "Homecoming", exact: true })).toHaveAttribute("aria-pressed", "true", { timeout: 15_000 });
  await page.goto("/designs/nothing");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page is not here");
});

test("the designs never move by themselves", async ({ page }) => {
  await page.goto("/designs/all");
  await page.waitForLoadState("networkidle");
  const places = () => page.getByRole("region", { name: "All designs" }).getByRole("listitem").evaluateAll((all) => all.map((one) => `${one.textContent} ${Math.round(one.getBoundingClientRect().left)}`));
  const before = await places();
  await page.waitForTimeout(6000); // they used to change after 4.5 seconds
  expect(await places()).toEqual(before);
});

test("the pages of each photo website change by themselves, can be stopped, and lead to a page of their own", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const piles = page.getByRole("list", { name: "Photo websites" }).getByRole("listitem");
  await expect(piles).toHaveCount(4);
  await piles.first().scrollIntoViewIfNeeded();
  const front = () => piles.evaluateAll((all) => all.map((one) => [...one.querySelectorAll("img")].findIndex((sheet) => sheet.hasAttribute("data-front"))));
  const first = await front();
  await expect.poll(async () => (await front()).every((at, i) => at !== first[i]), { timeout: 8000 }).toBe(true);
  await page.getByRole("button", { name: "Stop the changing pages" }).click();
  const stopped = await front();
  await page.waitForTimeout(3000);
  expect(await front()).toEqual(stopped);
  await expectFitsPhone(page);
  await piles.filter({ hasText: "Pregnancy shoot" }).getByRole("link").click();
  await expect(page).toHaveURL("/albums/pregnancy");
  await expect(page.getByRole("list", { name: "Page by page" }).getByRole("listitem")).toHaveCount(4);
  await page.getByRole("link", { name: /Turn the page/ }).click();
  await expect(page).toHaveURL("/albums/wedding");
});

test("the home page has no list of templates or plans, only links to them", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("region", { name: / designs$/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^Create with/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Choose a design" })).toHaveAttribute("href", "/designs");
  await expect(page.getByRole("list", { name: "Plans" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "See the plans" })).toHaveCount(0);
  await page.locator("#plans").getByRole("link", { name: /from Rs\. 5,000 Compare all plans/ }).click();
  await expect(page).toHaveURL("/plans");
  await expect(page.getByRole("list", { name: "Plans" }).getByRole("heading")).toHaveText(["Essential", "Complete", "Signature Custom"]);
});

test("phones swipe through the features, and the event links lead to the right designs", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true })).newPage();
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".tour")).toBeHidden(); // that one is for computers
  const row = page.getByRole("list", { name: "What you get" });
  await expect(row.getByRole("heading")).toHaveText(["Invitation", "Event website", "Guest list", "Replies", "Table seating", "Planner"]);
  await row.evaluate((list) => list.scrollIntoView({ block: "center", behavior: "instant" }));
  const box = (await row.boundingBox())!;
  const finger = await page.context().newCDPSession(page);
  await finger.send("Input.synthesizeScrollGesture", { x: 250, y: Math.round(box.y + 200), xDistance: -220, yDistance: 0, gestureSourceType: "touch" });
  await expect(row.getByRole("heading", { name: "Event website" })).toBeInViewport({ ratio: 1 });
  await expect(row.getByRole("heading", { name: "Invitation" })).not.toBeInViewport({ ratio: 0.2 }); // only its edge still shows
  await page.waitForTimeout(900);
  await expect(row.getByRole("heading", { name: "Event website" })).toBeInViewport({ ratio: 1 }); // the page agrees with the finger
  await expectFitsPhone(page);
  await row.getByRole("button", { name: "Look inside Araliya" }).first().dispatchEvent("click");
  await expect(page.getByRole("dialog", { name: "Araliya preview" })).toBeVisible();
  await page.getByRole("button", { name: "Close preview" }).click();
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.click();
  const kinds = page.getByRole("list", { name: "Designs for" });
  await expect(kinds.getByRole("link")).toHaveText(["Wedding", "Homecoming", "Both", "Birthday", "Corporate", "Baby shower", "Show me all"]);
  await page.keyboard.press("Escape");
  await expect(kinds).toHaveCount(0);
  await expect(menu).toBeFocused();
  await menu.click();
  await expectFitsPhone(page);
  await kinds.getByRole("link", { name: "Baby shower" }).click();
  await expect(kinds).toHaveCount(0);
  await expect(page).toHaveURL(/\/designs\/baby-shower$/);
  await expect(page.getByRole("region", { name: "Baby Shower designs" })).toBeVisible();
  await page.context().close();
});

test("there is one header, and its Designs button opens the kinds of events", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/plans");
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(page.getByRole("banner").getByRole("navigation")).toHaveCount(1);
  const designs = page.getByRole("banner").getByRole("button", { name: "Designs" });
  await designs.click();
  const kinds = page.getByRole("list", { name: "Designs for" });
  await expect(kinds.getByRole("link")).toHaveCount(7);
  await page.mouse.click(700, 850); // beside the menu
  await expect(kinds).toHaveCount(0);
  await designs.click();
  await kinds.getByRole("link", { name: "Corporate" }).click();
  await expect(page).toHaveURL(/\/designs\/corporate$/);
});

test("an arrow goes back to the top, and the bar for an own design is on every page of designs", async ({ page }) => {
  for (const kind of ["wedding", "both", "birthday"]) {
    await page.goto(`/designs/${kind}`);
    await expect(page.getByRole("complementary", { name: "Your own design" }).getByRole("button", { name: "Tell us your idea" })).toBeVisible();
  }
  const arrow = page.getByRole("button", { name: "Back to the top" });
  await expect(arrow).toHaveCount(0);
  await page.evaluate(() => scrollTo({ top: 1500, behavior: "instant" }));
  await arrow.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(arrow).toHaveCount(0);
});

test("the venue suggests hotels in Sri Lanka, and choosing one writes the town", async ({ page }) => {
  await page.goto("/sign-up?template=birthday%2Fmonara");
  await page.getByLabel("Name", { exact: false }).first().fill("Amaya");
  await page.getByRole("button", { name: "Next" }).click();
  const venue = page.getByLabel("Venue", { exact: true });
  const town = page.getByLabel("Town or address (optional)");
  const hotels = page.getByRole("listbox", { name: "Hotels in Sri Lanka" }).getByRole("option");
  await venue.click();
  await expect(hotels).toHaveCount(6);
  await expectFitsPhone(page);
  await venue.fill("kandalama");
  await hotels.first().click();
  await expect(venue).toHaveValue("Heritance Kandalama");
  await expect(town).toHaveValue("Dambulla");
  await expect(hotels).toHaveCount(0);
  await venue.fill("jetwing jaffna");
  await venue.press("ArrowDown");
  await venue.press("Enter");
  await expect(town).toHaveValue("Jaffna");
  await venue.fill("My uncle's garden"); // any other place
  await expect(hotels).toHaveCount(0);
  await expect(venue).toHaveValue("My uncle's garden");
});

test("Create asks what it is for, and WhatsApp is always near", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Write to us on WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/94786820343\?text=/);
  const start = page.getByRole("banner").getByRole("link", { name: /^Create/ });
  for (const [kind, question] of [["Birthday", "Whose birthday is it?"], ["Corporate event", "What is the event?"], ["Baby shower", "Who is the baby shower for?"], ["Homecoming", "Whose day is it?"]]) {
    await start.click();
    await expect(page.getByRole("heading", { name: "What is it for?" })).toBeVisible();
    await page.getByRole("list", { name: "Kinds of events" }).getByRole("link", { name: kind }).click();
    await expect(page.getByRole("heading", { name: question })).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Homecoming", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/designs/birthday");
  await page.getByRole("complementary", { name: "Your own design" }).getByRole("button", { name: "Tell us your idea" }).click();
  await expect(page.getByRole("dialog").getByRole("link", { name: "Or tell us on WhatsApp" })).toHaveAttribute("href", /wa\.me\/94786820343/);
});

test("on phones the page scrolls on past the features, without sticking to them", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true })).newPage();
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const row = page.getByRole("list", { name: "What you get" });
  await row.evaluate((list) => list.scrollIntoView({ block: "center", behavior: "instant" }));
  const before = (await row.boundingBox())!.y, from = await page.evaluate(() => scrollY);
  const finger = await page.context().newCDPSession(page);
  await finger.send("Input.synthesizeScrollGesture", { x: 180, y: 600, xDistance: 0, yDistance: -400, speed: 1600, gestureSourceType: "touch" });
  const gone = (await page.evaluate(() => scrollY)) - from;
  expect(gone).toBeGreaterThan(300);
  expect(Math.abs(before - (await row.boundingBox())!.y - gone)).toBeLessThan(5); // the row moves with the page
  await page.context().close();
});

test("a mouse can pull a row in a narrow window, and letting go does not open a card", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const row = page.getByRole("list", { name: "What you get" });
  await row.evaluate((list) => list.scrollIntoView({ block: "center", behavior: "instant" }));
  const box = (await row.boundingBox())!;
  await page.mouse.move(180, box.y + 200);
  await page.mouse.down();
  await page.mouse.move(20, box.y + 200, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(row.getByRole("heading", { name: "Event website" })).toBeInViewport({ ratio: 1 });
});

test("on computers scrolling down opens the features one by one", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const chosen = page.locator("#features button[aria-expanded=true]");
  await page.locator(".tour").evaluate((tour) => scrollTo({ top: tour.getBoundingClientRect().top + scrollY - 92, behavior: "instant" }));
  await page.mouse.move(700, 500);
  const seen: string[] = [];
  for (let i = 0; i < 40 && seen.at(-1) !== "Planner"; i++) {
    const name = (await chosen.textContent())!;
    if (name !== seen.at(-1)) seen.push(name);
    await expect(page.locator(".feature-picture")).toBeInViewport({ ratio: 0.98 });
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(150);
  }
  expect(seen).toEqual(["Invitation", "Event website", "Guest list", "Replies", "Table seating", "Planner"]);
  await page.mouse.wheel(0, 1600); // and then the page goes on
  await expect(page.locator(".feature-picture")).not.toBeInViewport({ ratio: 0.5 });
});

test("on computers a click on a name shows its feature", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const chosen = page.locator("#features button[aria-expanded=true]");
  await expect(chosen).toHaveText("Invitation");
  for (const name of ["Event website", "Guest list", "Replies", "Table seating", "Planner"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(chosen).toHaveText(name);
    await expect(page.locator(".feature-picture")).toBeInViewport();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("small videos play one after the other at the top, and can be stopped", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  const films = page.locator(".story-picture video");
  const playing = () => films.evaluateAll((all) => all.findIndex((film) => !(film as HTMLVideoElement).paused && (film as HTMLVideoElement).currentTime > 0));
  await expect(films).toHaveCount(3);
  await expect.poll(playing, { timeout: 15_000 }).toBe(0);
  await expect.poll(playing, { timeout: 25_000 }).toBe(1); // after 7 seconds
  await page.getByRole("button", { name: "Stop the top videos" }).click();
  await expect.poll(playing).toBe(-1);
  // Nothing is loaded for visitors who want no movement.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.waitForLoadState("networkidle");
  expect(await films.evaluateAll((all) => all.filter((film) => (film as HTMLVideoElement).src).length)).toBe(0);
});

for (const viewport of [{ width: 360, height: 740 }, { width: 1440, height: 900 }]) {
  test(`one video at a time at the top, and it changes with the words while scrolling, at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const shown = () => page.locator(".story-picture video").evaluateAll((all) => all.flatMap((film, i) => ((film as HTMLElement).dataset.on ? [i] : [])));
    await expect(page.locator(".story-picture img")).toHaveCount(0); // no photos here
    await page.getByRole("button", { name: "Stop the top videos" }).click(); // now only scrolling changes them
    const way = await page.locator(".story").evaluate((story) => (story as HTMLElement).offsetHeight - innerHeight);
    for (const [part, photo, word] of [[0, 0, "Invite"], [0.5, 1, "Share"], [0.9, 2, "Reply"], [0, 0, "Invite"]] as const) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), way * part);
      await expect.poll(shown).toEqual([photo]);
      await expect.poll(() => page.locator(".story-word", { hasText: word }).evaluate((el) => getComputedStyle(el.closest("[class*=grid-area]")!).opacity)).toBe("1");
      await expect(page.getByRole("link", { name: "Choose a design" })).toBeInViewport({ ratio: 1 }); // the buttons stay
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
    await page.getByRole("link", { name: "Choose a design" }).click();
    await expect(page).toHaveURL("/designs");
  });
}

test("the three videos at the top follow each other, and then start again", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  const playing = () => page.locator(".story-picture video").evaluateAll((all) => all.flatMap((film) => ((film as HTMLVideoElement).paused ? [] : [(film as HTMLVideoElement).src.split("/").pop()])).join());
  for (const [name, word] of [[/^garden/, "Invite"], [/^ruvi/, "Share"], [/^mali/, "Reply"], [/^garden/, "Invite"]] as const) {
    await expect.poll(playing, { timeout: 15_000 }).toMatch(name);
    await expect.poll(() => page.locator(".story-word", { hasText: word }).evaluate((el) => getComputedStyle(el.closest("[class*=grid-area]")!).opacity)).toBe("1");
  }
  await page.getByRole("button", { name: "Stop the top videos" }).click();
  await expect.poll(playing).toBe("");
});

test("the wide video loads only when it is seen, and can be stopped", async ({ page }) => {
  test.setTimeout(40_000);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const films = page.locator("video[poster*=ceremony], video[poster*=toast], video[poster*=ring]");
  await expect(films).toHaveCount(3);
  expect(await films.evaluateAll((all) => all.filter((film) => (film as HTMLVideoElement).src).length)).toBe(0);
  const playing = () => films.evaluateAll((all) => all.filter((film) => !(film as HTMLVideoElement).paused).length);
  await films.first().evaluate((film) => film.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect.poll(playing, { timeout: 15_000 }).toBe(1);
  await page.getByRole("button", { name: "Stop the videos" }).click();
  await expect.poll(playing).toBe(0);
});

test("the home page is a row of posters with the three tulips and the couple only", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Invite everyone by name.");
  await expectFitsPhone(page);
  const pictures = await page.locator(".flower img").evaluateAll((all) => all.map((img) => decodeURIComponent((img as HTMLImageElement).src).match(/media\/([a-z]+)/)![1]));
  expect([...new Set(pictures)].sort()).toEqual(["bouquet", "cream", "dancing", "pink", "red", "together", "walking"]);
});

test("the event website opens a computer or phone preview, and leads to choosing a design", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false })).newPage();
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Event website", exact: true }).click();
  await page.locator(".feature-picture").getByRole("button", { name: "Look inside an event website" }).dispatchEvent("click");
  const dialog = page.getByRole("dialog", { name: "Araliya preview" });
  const width = async () => (await dialog.locator("iframe").boundingBox())!.width;
  expect(await width()).toBeGreaterThan(800);
  await dialog.getByRole("button", { name: "Phone", exact: true }).click();
  await expect.poll(width).toBeLessThan(400);
  await expect(dialog.getByRole("link", { name: "Create with this design" })).toHaveAttribute("href", "/sign-up?template=wedding%2Faraliya");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await page.getByRole("button", { name: "Invitation", exact: true }).click();
  await page.getByRole("link", { name: "See all designs" }).click();
  await expect(page).toHaveURL("/designs");
});

test("music starts when the guest opens the invitation, not before, and can be muted", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => request.url().includes("music") && requests.push(request.url()));
  await page.goto("/preview/wedding/araliya/en");
  await page.waitForLoadState("networkidle");
  expect(requests).toEqual([]);
  await page.getByRole("button", { name: /Open invitation/ }).click();
  await expect(page.getByRole("button", { name: "Mute music" })).toBeVisible();
  await expect.poll(() => page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.currentTime)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Mute music" }).click();
  expect(await page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.paused)).toBe(true);
  await expect(page.getByRole("button", { name: "Play music" })).toBeVisible();
});

test("a wedding sample has every part of an invitation", async ({ page }) => {
  await page.goto("/preview/wedding/poruwa-gold/en");
  await page.locator(".gate button").click();
  await expect(page.getByRole("img", { name: "Nethmi & Kavindu" })).toBeVisible();
  for (const title of ["Programme", "Venue", "Our story", "Photos", "Will you join us?", "Questions? Ask us"]) await expect(page.getByRole("heading", { name: title })).toBeVisible();
  for (const words of ["Dress code", "Colours to wear", "Add to your calendar", /^Thank you for being part/]) await expect(page.getByText(words, { exact: typeof words === "string" })).toBeVisible();
  await expect(page.getByRole("link", { name: "WhatsApp Sahan" })).toBeVisible();
  const file = await page.request.get((await page.getByRole("link", { name: "iPhone, Outlook" }).getAttribute("href"))!);
  expect(file.headers()["content-type"]).toContain("text/calendar");
  expect(await file.text()).toContain("SUMMARY:Nethmi & Kavindu: Wedding");
});

test("sample reply asks for an answer, then says nothing was sent", async ({ page }) => {
  await page.goto("/preview/wedding/poruwa-gold/en");
  await page.locator(".gate button").click();
  await expect(page.locator(".gate")).toBeHidden();
  await page.getByRole("button", { name: "Send reply" }).click();
  await expect(page.getByText("Choose one of the answers above.")).toBeVisible();
  await page.getByText("Yes, I'll be there").click();
  await page.getByLabel("How many are coming?").selectOption("1");
  await page.getByRole("button", { name: "Send reply" }).click();
  await expect(page.getByText("This is a sample, so nothing was sent.")).toBeVisible();
});

test("reduced motion opens the envelope at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/preview/wedding/nil-manel/en");
  await page.locator(".gate button").click();
  expect(await page.locator(".gate").evaluate((gate) => getComputedStyle(gate).visibility + getComputedStyle(gate).transitionProperty)).toBe("hiddennone");
});

test("previews show the invitation without a mark over it", async ({ page }) => {
  await page.goto("/preview/wedding/araliya/en");
  await expect(page.getByRole("button", { name: /Open invitation/ })).toBeVisible();
  await expect(page.locator(".watermark")).toHaveCount(0);
});
