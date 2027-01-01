import { test, type Page } from "@playwright/test";
import { signUp, newAdmin, approvePlan, button, slip } from "./helpers";
const O = process.env.OUT!;
const snap = async (p: Page, url: string, n: string) => { await p.goto(url); for (const [s, w, h] of [["c", 1280, 860], ["p", 390, 844]] as const) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(900); await p.screenshot({ path: `${O}/L-${n}-${s}.png`, fullPage: true }); } };
test("customer", async ({ page }) => {
  test.setTimeout(150000);
  const id = await signUp(page, `look-${Date.now()}@example.com`);
  await snap(page, `/app/studio/${id}`, "edit");
  for (const f of ["Font", "Dress code and colours"]) { const b = page.getByRole("button", { name: f, exact: true }); await b.click(); }
  await page.waitForTimeout(900); await page.screenshot({ path: `${O}/L-open-p.png`, fullPage: true });
  const tabs = page.getByRole("group", { name: "Letters" });
  for (const [t, k] of [["Sinhala", "si"], ["Tamil", "ta"]]) { await tabs.getByText(t).click(); await page.waitForTimeout(1200); await page.screenshot({ path: `${O}/L-open${k}-p.png`, fullPage: true }); }
  await page.getByRole("button", { name: "Names and words", exact: true }).click();
  for (const [k, t, a, b, fonts] of [["s", "Sinhala", "\u0d85\u0db8\u0dcf", "\u0dbb\u0dc0\u0dd2", ["Traditional", "Round", "Poster"]], ["t", "Tamil", "\u0b85\u0bae\u0bbe", "\u0bb0\u0bb5\u0bbf", ["Traditional", "Soft", "Handwriting"]]] as const) {
    await page.getByLabel("First name", { exact: true }).fill(a); await page.getByLabel("Partner's first name", { exact: true }).fill(b);
    await tabs.getByText(t).click();
    for (const [i, n] of fonts.entries()) { await page.getByRole("button", { name: n, exact: true }).click(); await page.waitForTimeout(1300); const v = await page.context().newPage(); await v.setViewportSize({ width: 360, height: 640 }); await v.goto(`/my-invitation/${id}${["", "?design=wedding%2Fbeeralu", "?design=wedding%2Fmidnight"][i]}`); await v.waitForTimeout(700); await v.screenshot({ path: `${O}/L-${k}${i}-p.png` }); await v.close(); }
  }
  await snap(page, "/app", "space");
  await page.evaluate(async (u) => { await fetch(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ date: "2028-03-14", time: "18:00", venueName: "Family Home", venueAddress: "" }) }); }, `/api/events/${id}/second`);
  await approvePlan(page, id).catch(() => {});
  await page.goto("/app"); await snap(page, "/app", "two");
  await snap(page, "/app/account", "account"); await snap(page, "/app/planner/budget", "budget0");
  await button(page, "Use this budget").click(); await page.waitForTimeout(800); await snap(page, "/app/planner/budget", "budget1");
  await snap(page, "/app/planner/vendors", "vendors");
});
test("admin", async ({ page, browser }) => {
  test.setTimeout(150000);
  const id = await signUp(page, `look2-${Date.now()}@example.com`);
  const a = await newAdmin(browser, `looka-${Date.now()}@example.com`);
  await page.goto("/app/help"); await page.getByLabel("Your message").fill("How do I add my parents' names?"); await button(page, "Send message").click(); await page.waitForTimeout(600);
  for (const [u, n] of [["/admin/settings", "bank"], ["/admin", "admin"], ["/admin/customers", "customers"], ["/admin/messages", "messages"], ["/admin/orders", "orders"]]) await snap(a, u, n);
});
