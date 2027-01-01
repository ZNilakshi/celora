// Photographs four places of each photo website example, on a computer and on a phone, and saves them in public/photo-pages/<slug>/.
// Run it after an example or its photos change. Start the app first, then: node scripts/make-photo-pages.mjs
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.env.BASE_URL ?? "http://localhost:3000";
/** How far down each picture starts on a computer, in pixels. The last one is always the end. The names are in src/lib/albums.ts. */
const PLACES = { wedding: [0, 759, 1526], "wedding-pre-shoot": [0, 760, 1400], newborn: [0, 700, 1330], pregnancy: [0, 660, 1740] };
const SCREENS = { page: { viewport: { width: 1280, height: 800 } }, phone: { viewport: { width: 390, height: 780 }, deviceScaleFactor: 1.5 } };

const browser = await chromium.launch({ channel: "chrome" });
await Promise.all(Object.entries(PLACES).flatMap(([slug, places]) => Object.entries(SCREENS).map(async ([name, screen]) => {
  const folder = `public/photo-pages/${slug}`;
  await mkdir(folder, { recursive: true });
  const page = await (await browser.newContext({ ...screen, reducedMotion: "reduce" })).newPage();
  await page.goto(`${base}/album-preview/${slug}`);
  await page.addStyleTag({ content: "nextjs-portal { display: none !important } html { scroll-behavior: auto !important; scrollbar-width: none }" });
  await page.locator("img").evaluateAll((all) => Promise.all(all.map((img) => { img.loading = "eager"; return img.decode().catch(() => {}); })));
  await page.evaluate(() => document.fonts.ready);
  for (let i = 0; i < 4; i++) {
    await page.evaluate(([i, y, phone]) => { const way = document.documentElement.scrollHeight - innerHeight; scrollTo(0, i === 3 ? way : phone ? (way * i) / 3 : y); }, [i, places[i] ?? 0, name === "phone"]);
    await page.waitForTimeout(150);
    await sharp(await page.screenshot()).jpeg({ quality: 82, mozjpeg: true }).toFile(`${folder}/${name}-${i + 1}.jpg`);
  }
})));
await browser.close();
console.log("Saved the pages of the photo websites");
