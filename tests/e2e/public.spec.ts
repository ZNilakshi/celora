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

test("the feature list shows one picture at a time, and the event links lead to the right designs", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  for (const [name, words] of [["Guest list", "personal link on WhatsApp"], ["Table seating", "seats are still free"], ["Guest photos", "With the guest gallery"]]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.getByText(words)).toBeVisible();
    await expect(page.locator(".feature-picture")).toHaveCount(1);
    await expectFitsPhone(page);
  }
  await page.getByRole("navigation", { name: "Events" }).getByRole("link", { name: "Baby showers" }).click();
  await expect(page).toHaveURL(/\/designs#baby-shower$/);
  await expect(page.getByRole("region", { name: "Baby Shower designs" })).toBeInViewport();
});

test("the wall of designs opens a computer or phone preview, and leads to choosing a design", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false })).newPage();
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Event website", exact: true }).click();
  const wall = page.locator(".wall");
  await wall.scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  const place = () => page.locator(".wall-column").first().evaluate((column) => getComputedStyle(column).transform);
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
  await page.locator(".scene").getByRole("button", { name: "Look inside Newborn baby" }).dispatchEvent("click");
  await expect(page.getByRole("dialog", { name: "Newborn baby preview" }).getByRole("link", { name: "Ask for a website like this" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Invitation", exact: true }).click();
  await page.getByRole("link", { name: "See all designs" }).click();
  await expect(page).toHaveURL("/designs");
});

test("an envelope opens, its cards spread over the table, and each card opens its design", async ({ browser }) => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 360, height: 740 }]) {
    const page = await (await browser.newContext({ viewport })).newPage();
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const scene = page.locator(".scene");
    const card = scene.getByRole("button", { name: "Look inside Poruwa Gold" });
    const opacity = () => card.evaluate((el) => Number(getComputedStyle(el.closest(".thing")!).opacity));
    expect(await opacity()).toBe(0); // it waits until it is seen
    await scene.scrollIntoViewIfNeeded();
    await scene.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(opacity).toBe(1);
    // Every card that is shown can be reached: nothing lies over its middle.
    await page.getByRole("button", { name: "Stop the moving picture" }).click();
    await page.waitForTimeout(2000);
    const place = () => card.evaluate((el) => el.getBoundingClientRect().top);
    const stopped = await place();
    await page.waitForTimeout(400);
    expect(await place()).toBe(stopped);
    const covered = await scene.getByRole("button", { name: /^Look inside/ }).evaluateAll((cards) => cards.filter((el) => {
      const box = el.getBoundingClientRect(), stage = el.closest(".scene")!.getBoundingClientRect();
      const x = (Math.max(box.left, stage.left) + Math.min(box.right, stage.right)) / 2, y = (Math.max(box.top, stage.top) + Math.min(box.bottom, stage.bottom)) / 2;
      return el.checkVisibility() && y > 130 && y < innerHeight && !el.contains(document.elementFromPoint(x, y));
    }).map((el) => el.getAttribute("aria-label")));
    expect(covered).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await card.click();
    await expect(page.getByRole("dialog", { name: "Poruwa Gold preview" })).toBeVisible();
    await page.context().close();
  }
});

test("the home picture shrinks while scrolling, and the parts of WedVibe gather around it", async ({ page }) => {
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
  await expectFitsPhone(page);
  // With motion turned off, everything is simply there.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  expect(await width()).toBe(full);
  expect(await shown(words)).toBe(1);
  await expect(page.locator(".story-words")).not.toHaveAttribute("inert");
  await page.getByRole("link", { name: "Choose a design" }).click();
  await expect(page.locator("#designs")).toBeInViewport();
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
