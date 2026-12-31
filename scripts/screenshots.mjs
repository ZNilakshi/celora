// Saves phone (360px) and desktop screenshots of every page to screenshots/.
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const pages = { landing: "/", designs: "/designs", plans: "/plans", terms: "/terms", refunds: "/refunds", privacy: "/privacy", "sign-up": "/sign-up?template=wedding/araliya&plan=wedding-complete", "design-system": "/design-system" };
const samples = ["wedding/poruwa-gold", "wedding/araliya", "wedding/nil-manel", "birthday/sarungal", "birthday/rae-eliya", "corporate/meridian", "corporate/sandhya", "baby-shower/punchi-ali", "baby-shower/sihina", "birthday/monara", "corporate/kandukara", "baby-shower/kedella"].map((id) => `/preview/${id}`);
await mkdir("screenshots", { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });

async function shoot(ctx, url, file, before, fullPage = true) {
  const page = await ctx.newPage();
  await page.goto(base + url, { waitUntil: "load" });
  await before?.(page);
  if (fullPage) {
    // Scroll once so lazy images load.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
    await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  }
  await page.evaluate(() => document.fonts.ready.then(() => {}));
  await page.screenshot({ path: `screenshots/${file}.jpg`, type: "jpeg", quality: 80, fullPage });
  await page.close();
}
const openGate = (page) => page.locator(".gate button").click();
const openPreview = async (page) => {
  await page.getByRole("button", { name: "Preview Araliya" }).click();
  await page.frameLocator("iframe").getByText("Tap to open").waitFor();
  await page.frameLocator("iframe").locator("body").evaluate(() => document.fonts.ready.then(() => {}));
};

const jobs = [
  ...Object.entries(pages).map(([name, url]) => () => shoot(context, url, `phone-${name}`)),
  ...["landing", "designs", "plans"].map((name) => () => shoot(desktop, pages[name], `desktop-${name}`)),
  ...samples.flatMap((url) => {
    const name = url.split("/").pop();
    return [
      () => shoot(context, `${url}/en`, `phone-${name}-envelope`, undefined, false),
      () => shoot(context, `${url}/en`, `phone-${name}`, openGate),
    ];
  }),
  () => shoot(context, "/preview/wedding/poruwa-gold/si", "phone-poruwa-gold-sinhala", openGate),
  () => shoot(context, "/preview/wedding/nil-manel/ta", "phone-nil-manel-tamil", openGate),
  () => shoot(context, "/designs", "phone-preview", openPreview, false),
  () => shoot(desktop, "/designs", "desktop-preview", openPreview, false),
  () => shoot(context, "/", "phone-hero-open", (page) => page.getByRole("button", { name: /Open the envelope/ }).click(), false),
  () => shoot(context, "/designs", "phone-sheet", (page) => page.getByRole("button", { name: /Style/ }).click(), false),
];
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
await browser.close();
