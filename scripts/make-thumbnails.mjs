// Photographs the first screen of each template, in the shape of a phone, and saves templates/<category>/<name>/thumbnail.jpg.
// Also wide.jpg (on a computer) and inside.jpg (further down, for the cards on the Designs pages).
// Start the app first, then: npm run thumbnails [-- wedding/araliya], or: npm run thumbnails -- inside (only those pictures)
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { buildTemplates, scanCustom, scanTemplates } from "./build-templates.mjs";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const onlyInside = process.argv[2] === "inside";
const only = onlyInside ? undefined : process.argv[2];
const root = process.cwd();
const folder = path.join(root, "templates");
// Custom designs can be photographed only from "npm run dev", so they are left out unless named.
const templates = (only?.startsWith("custom/") ? await scanCustom(folder) : await scanTemplates(folder)).filter((t) => !only || `${t.category}/${t.slug}` === only);

const browser = await chromium.launch({ channel: "chrome" });
// The computer view, for the wall of designs on the home page.
const computer = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
async function shoot(page, url, file) {
  await page.goto(url);
  await page.addStyleTag({ content: ".watermark, [data-music], [data-cover], nextjs-portal { display: none !important }" });
  await page.locator(".gate button").click({ timeout: 5000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await photosReady(page);
  await sharp(await page.screenshot()).jpeg({ quality: 80, mozjpeg: true }).toFile(file);
}
/** Photos inside a design arrive later than the page. */
const photosReady = (page) => page.waitForFunction(() => [...document.images].every((img) => img.complete || !img.checkVisibility() || img.getBoundingClientRect().top > innerHeight));
const context = await browser.newContext({ viewport: { width: 360, height: 760 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
await Promise.all(
  templates.map(async ({ category, slug }) => {
    const page = await context.newPage();
    const wide = category !== "custom" && !onlyInside && (await computer.newPage());
    if (wide) await shoot(wide, `${base}/preview/${category}/${slug}/en`, path.join(folder, category, slug, "wide.jpg"));
    await page.goto(`${base}/preview/${category}/${slug}/en`);
    await page.addStyleTag({ content: ".watermark, [data-music], [data-cover], nextjs-portal { display: none !important }" });
    await page.locator(".gate button").click();
    await page.evaluate(() => document.fonts.ready);
    const save = async (file) => {
      await photosReady(page);
      await sharp(await page.screenshot()).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(folder, category, slug, file));
    };
    if (!onlyInside) await save("thumbnail.jpg");
    if (category === "custom") return;
    await page.locator("h2").first().evaluate((title) => scrollTo({ top: title.getBoundingClientRect().top + scrollY - 48, behavior: "instant" }));
    await page.waitForTimeout(300);
    await save("inside.jpg");
  }),
);
await browser.close();
await buildTemplates(root);
console.log(`Saved ${templates.length} thumbnails`);
