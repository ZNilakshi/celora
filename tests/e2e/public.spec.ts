import { expect, test } from "@playwright/test";
import { expectFitsPhone } from "./helpers";

const sitePages = ["/sign-in", "/forgot", "/reset", "/", "/designs", "/albums", "/albums/request", "/album-preview/wedding", "/album-preview/wedding-pre-shoot", "/album-preview/newborn", "/album-preview/pregnancy", "/plans", "/terms", "/privacy", "/refunds", "/sign-up", "/design-system"];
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

test("visitor moves the slide shows and previews on the landing page without signing in", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // the slides stay where the test puts them
  await page.goto("/");
  // Every kind of event has its own slide show, in this order.
  await expect(page.locator("#designs h3")).toHaveText(["Wedding", "Birthday", "Corporate", "Baby Shower"]);
  const middle = (kind: string) => page.getByRole("region", { name: `${kind} designs` }).locator("[data-middle]");
  for (const [kind, first, second] of [["Birthday", "Monara", "Rae Eliya"], ["Baby Shower", "Kedella", "Punchi Ali"], ["Wedding", "Araliya", "Nil Manel"]]) {
    await expect(middle(kind).getByRole("heading")).toHaveText(first);
    await expect(async () => { // a tap before the page has finished loading does nothing
      if (await middle(kind).getByRole("heading").textContent() === first) await page.getByRole("button", { name: `Next ${kind} design` }).click();
      await expect(middle(kind).getByRole("heading")).toHaveText(second, { timeout: 500 });
    }).toPass();
  }
  await page.getByRole("button", { name: "Preview Nil Manel" }).click();
  const phone = page.frameLocator("dialog iframe");
  await phone.getByRole("button", { name: /Tap to open/ }).click();
  await expect(phone.getByRole("heading", { level: 1 })).toContainText("Nethmi");
  await expect(page).toHaveURL("/");
  await page.getByRole("button", { name: "Close preview" }).click();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.getByRole("button", { name: "Previous Wedding design" }).click();
  await page.getByRole("button", { name: "Preview Araliya" }).click();
  await expect(page.getByRole("dialog", { name: "Araliya preview" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.getByRole("button", { name: "Preview Araliya" }).click();
  await phone.getByRole("button", { name: /Tap to open/ }).click();
  await phone.getByRole("heading", { level: 1 }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("Create keeps the chosen design", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // the slides wait for the test
  await page.goto("/designs");
  await page.getByRole("link", { name: "Create with Araliya" }).click();
  await page.emulateMedia({ reducedMotion: null });
  await expect(page).toHaveURL(/template=wedding%2Faraliya/);
  await expect(page.getByText("Design: Araliya")).toBeVisible();
});

test("the slide show moves by itself, pauses, and stays still with reduced motion", async ({ page }) => {
  test.setTimeout(45_000); // it waits for the slides about 16 seconds
  await page.goto("/designs");
  const wedding = page.getByRole("region", { name: "Wedding designs" });
  const name = wedding.locator("[data-middle]").getByRole("heading");
  await expect(name).toHaveText("Araliya");
  await expect(name).toHaveText("Nil Manel", { timeout: 8000 });
  await wedding.getByRole("button", { name: "Pause the Wedding slide show" }).click();
  const shown = await name.textContent();
  await page.waitForTimeout(5500);
  await expect(name).toHaveText(shown!);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(name).toHaveText("Araliya");
  await page.waitForTimeout(5500);
  await expect(name).toHaveText("Araliya");
});

test("a finger pulls the slides, and they settle on the next design", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" })).newPage();
  await page.goto("/designs");
  const show = page.getByRole("region", { name: "Birthday designs" });
  const name = show.locator("[data-middle]").getByRole("heading");
  await expect(name).toHaveText("Monara");
  await show.locator("[data-middle] img").scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  const finger = await page.context().newCDPSession(page);
  const box = (await show.locator("[data-middle] img").boundingBox())!;
  const x = box.x + box.width / 2, y = Math.min(600, box.y + 150);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", at?: number) => finger.send("Input.dispatchTouchEvent", { type, touchPoints: at === undefined ? [] : [{ x: at, y }] });
  const swipe = async (by: number) => {
    await touch("touchStart", x);
    for (let step = 1; step <= 5; step++) await touch("touchMove", x + (by * step) / 5);
  };
  await swipe(-110);
  await expect.poll(async () => (await show.locator("[data-middle] img").boundingBox())!.x).toBeLessThan(box.x - 50); // it follows the finger
  await touch("touchEnd");
  await expect(name).toHaveText("Rae Eliya");
  await page.waitForTimeout(900);
  await swipe(110);
  await touch("touchEnd");
  await expect(name).toHaveText("Monara");
  await page.waitForTimeout(900);
  await swipe(-20); // too small to count
  await touch("touchEnd");
  await expect(name).toHaveText("Monara");
});

test("phones swipe through the features, and the event links lead to the right designs", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true })).newPage();
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".tour")).toBeHidden(); // that one is for computers
  const row = page.getByRole("list", { name: "What you get" });
  await expect(row.getByRole("heading")).toHaveText(["Invitation", "Event website", "Photo website", "Guest list", "Replies", "Table seating", "Planner", "Guest photos"]);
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
  await page.getByRole("navigation", { name: "Events" }).getByRole("link", { name: "Baby showers" }).click();
  await expect(page).toHaveURL(/\/designs#baby-shower$/);
  await expect(page.getByRole("region", { name: "Baby Shower designs" })).toBeInViewport();
  await page.context().close();
});

test("on phones, scrolling down brings the cards from the side one by one, and then the page goes on", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true })).newPage();
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const finger = await page.context().newCDPSession(page);
  const up = (distance: number) => finger.send("Input.synthesizeScrollGesture", { x: 180, y: 600, xDistance: 0, yDistance: -distance, speed: 1600, gestureSourceType: "touch" });
  for (const [name, cards] of [["What you get", 8], ["Photo websites", 4]] as const) {
    const row = page.getByRole("list", { name }), box = page.locator(".rail-down", { has: row });
    await box.evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 64, behavior: "instant" }));
    for (let i = 0; i < cards; i++) {
      await expect(row.getByRole("heading").nth(i)).toBeInViewport({ ratio: 1 });
      if (i < cards - 1) await up(((await box.evaluate((el) => (el as HTMLElement).offsetHeight - (el.firstElementChild as HTMLElement).offsetHeight)) / cards) * 1.05);
    }
    await up(500);
    await up(500);
    await expect(row.getByRole("heading").last()).not.toBeInViewport();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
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

test("scrolling down brings the features one by one, and a name leads to its place", async ({ browser }) => {
  const all = ["Invitation", "Event website", "Photo website", "Guest list", "Replies", "Table seating", "Planner", "Guest photos"];
  for (const viewport of [{ width: 1440, height: 900 }, { width: 1024, height: 700 }]) {
    const page = await (await browser.newContext({ viewport })).newPage();
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const chosen = page.locator("#features button[aria-expanded=true]"), picture = page.locator(".feature-picture");
    const top = await page.locator(".tour").evaluate((tour) => tour.getBoundingClientRect().top + scrollY);
    const way = await page.locator(".tour").evaluate((tour) => (tour as HTMLElement).offsetHeight - (tour.firstElementChild as HTMLElement).offsetHeight);
    for (const [i, name] of all.entries()) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top + ((i + 0.5) / all.length) * way);
      await expect(chosen).toHaveText(name);
      await expect(chosen).toBeInViewport({ ratio: 1 });
      await expect(picture).toBeInViewport({ ratio: 0.99 }); // name and picture are on the screen together
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
    await page.getByRole("button", { name: "Replies", exact: true }).click();
    await expect(chosen).toHaveText("Replies");
    await page.mouse.move(viewport.width / 2, 400);
    await page.mouse.wheel(0, viewport.height * 0.5);
    await expect(chosen).toHaveText("Table seating");
    await page.context().close();
  }
});

test("the home page is a row of posters with the three tulips and the couple only", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Invite everyone by name.");
  await expectFitsPhone(page);
  const pictures = await page.locator(".flower img").evaluateAll((all) => all.map((img) => decodeURIComponent((img as HTMLImageElement).src).match(/media\/([a-z]+)/)![1]));
  expect([...new Set(pictures)].sort()).toEqual(["bouquet", "close", "cream", "dancing", "pink", "red", "together", "walking"]);
});

test("the wall of designs opens a computer or phone preview, and leads to choosing a design", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false })).newPage();
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Event website", exact: true }).click();
  const wall = page.locator(".feature-picture .wall");
  await wall.scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  const place = () => wall.locator(".wall-column").first().evaluate((column) => getComputedStyle(column).transform);
  const before = await place();
  await expect.poll(place).not.toBe(before); // it moves by itself
  await page.getByRole("button", { name: "Stop the moving designs" }).click();
  await page.mouse.move(5, 5);
  const stopped = await place();
  await page.waitForTimeout(600);
  expect(await place()).toBe(stopped);
  await expect(wall.getByRole("button", { name: /^Look inside/ })).toHaveCount(12);

  await wall.getByRole("button", { name: "Look inside Araliya" }).dispatchEvent("click");
  const dialog = page.getByRole("dialog", { name: "Araliya preview" });
  const width = async () => (await dialog.locator("iframe").boundingBox())!.width;
  expect(await width()).toBeGreaterThan(800);
  await dialog.getByRole("button", { name: "Phone", exact: true }).click();
  await expect.poll(width).toBeLessThan(400);
  await expect(dialog.getByRole("link", { name: "Create with this design" })).toHaveAttribute("href", "/sign-up?template=wedding%2Faraliya");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  await page.getByRole("button", { name: "Photo website", exact: true }).click();
  await page.locator(".feature-picture").getByRole("button", { name: "Look inside Newborn baby" }).dispatchEvent("click");
  await expect(page.getByRole("dialog", { name: "Newborn baby preview" }).getByRole("link", { name: "Ask for a website like this" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Invitation", exact: true }).click();
  await page.getByRole("link", { name: "See all designs" }).click();
  await expect(page).toHaveURL("/designs");
});

test("the flowers go to the middle while scrolling, and the parts of WedVibe gather around it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const picture = page.locator(".story-picture"), words = page.getByRole("heading", { name: "One link for the whole celebration." });
  const width = async () => (await picture.boundingBox())!.width;
  const shown = (part: typeof words) => part.evaluate((element) => Number(getComputedStyle(element.closest(".story-piece")!).opacity));
  const full = await width();
  expect(await shown(words)).toBe(0);
  await page.evaluate(() => scrollTo({ top: innerHeight * 1.4, behavior: "instant" }));
  await expect.poll(width).toBeLessThan(full * 0.85);
  await expect.poll(() => shown(words)).toBe(1);
  await expect(page.locator(".story-words")).toHaveAttribute("inert"); // hidden buttons cannot be used
  // With motion turned off, everything is simply there.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  expect(await width()).toBe(full);
  expect(await shown(words)).toBe(1);
  await expect(page.locator(".story-words")).not.toHaveAttribute("inert");
  await page.getByRole("link", { name: "Choose a design" }).click();
  await expect(page.locator("#designs")).toBeInViewport();
});

test("on phones, too, the couple moves up while scrolling and the parts come in, and then the page goes on", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const words = page.getByRole("heading", { name: "One link for the whole celebration." }), card = page.locator(".story-piece", { hasText: "Poruwa ceremony" });
  const shown = (part: typeof words) => part.evaluate((element) => Number(getComputedStyle(element.closest(".story-piece")!).opacity));
  const top = async () => (await page.locator(".story-picture").boundingBox())!.y;
  const before = await top();
  expect(await shown(card)).toBe(0);
  await expect(page.getByRole("link", { name: "Choose a design" })).toBeInViewport({ ratio: 1 });
  await page.evaluate(() => scrollTo({ top: innerHeight, behavior: "instant" }));
  await expect.poll(() => shown(card)).toBe(1);
  expect(await top()).toBeLessThan(before);
  await expect(words).toBeInViewport({ ratio: 1 });
  await expect(card).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.evaluate(() => scrollTo({ top: innerHeight * 2.2, behavior: "instant" }));
  await expect(card).not.toBeInViewport();
});

test("hero envelope takes a guest name and opens", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/Write a guest/).fill("Aunty Malini");
  await page.getByRole("button", { name: "Open the envelope for Aunty Malini" }).click();
  await expect(page.locator(".envelope")).toHaveAttribute("data-open", "true");
});

test("music starts only when its button is tapped", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => request.url().includes("music") && requests.push(request.url()));
  await page.goto("/preview/wedding/araliya/en");
  await page.locator(".gate button").click();
  await expect(page.locator(".gate")).toBeHidden();
  const paused = () => page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.paused);
  expect(await paused()).toBe(true);
  expect(requests).toEqual([]);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect(page.getByRole("button", { name: "Pause music" })).toBeVisible();
  await expect.poll(() => page.locator("audio").evaluate((audio: HTMLAudioElement) => audio.currentTime)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause music" }).click();
  expect(await paused()).toBe(true);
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

test("previews carry the watermark", async ({ page }) => {
  await page.goto("/preview/wedding/araliya/en");
  await expect(page.locator(".watermark")).toBeVisible();
});
