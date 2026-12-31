import { expect, test, type Page } from "@playwright/test";
import { button, expectFitsPhone, field, signUp } from "./helpers";

const run = Date.now().toString(36);
const call = (page: Page, url: string, method: string, body?: object) => page.evaluate(async ([url, method, body]) => {
  const response = await fetch(url as string, { method: method as string, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  return response.status;
}, [url, method, body] as const);
/** The tables file: what is really saved. */
const saved = (page: Page, id: string) => page.evaluate(async (url) => (await (await fetch(url)).text()).replace(/^\uFEFF/, "").trim().split(/\r?\n/).slice(1), `/api/events/${id}/tables`);

async function hall(page: Page, name: string) {
  const id = await signUp(page, `${name}-${run}@example.com`);
  const guest = (name: string, seats: number, side = "bride") => ({ name, phone: "", seats, side, category: "Family", note: "", eventIds: [id] });
  expect(await call(page, `/api/events/${id}/guests`, "POST", { guests: [guest("Nimal Perera", 2), guest("Kamala Silva", 3, "groom"), guest("Sunil", 1)] })).toBe(200);
  expect(await call(page, `/api/events/${id}/tables`, "POST", { count: 2, seats: 4 })).toBe(200);
  await page.emulateMedia({ reducedMotion: "reduce" }); // scrolling ends at once
  await page.goto("/app/guests/tables");
  return id;
}

test("seating chart: drag everything with a mouse, edit, delete and undo", async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (dialog) => dialog.accept());
  const id = await hall(page, "chart");
  await page.setViewportSize({ width: 1700, height: 1500 });
  const undo = button(page, "Undo");
  const chair = (table: string, number: number) => page.locator(`[aria-label$=", ${table}, chair ${number}"]`);
  const drop = async (from: ReturnType<typeof button>, to: { x: number; y: number }) => {
    const box = (await from.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 20, box.y + box.height / 2 + 20, { steps: 3 });
    await page.mouse.move(to.x, to.y, { steps: 6 });
    await page.mouse.up();
  };
  const middle = async (item: ReturnType<typeof button>) => { const box = (await item.boundingBox())!; return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; };
  const table = (name: string) => page.getByRole("button", { name: new RegExp(`^${name}, \\d+ of`) });

  // A guest from the list to a chair. The rest of the invitation takes the next chairs.
  const third = page.locator('[data-drop^="chair:"][data-drop$=":3"]').first();
  await drop(button(page, /^Nimal Perera/), await middle(third));
  await expect(chair("Table 1", 3)).toHaveAttribute("title", "Nimal Perera");
  await expect(chair("Table 1", 4)).toHaveAttribute("title", "Nimal Perera, guest 2");
  await expect.poll(() => saved(page, id)).toContainEqual('Table 1,Nimal Perera,2,,"3, 4",');

  // One person to another chair, then the whole invitation to another table.
  await drop(chair("Table 1", 3), await middle(page.locator('[data-drop^="chair:"][data-drop$=":1"]').first()));
  await expect(chair("Table 1", 1)).toHaveAttribute("title", "Nimal Perera");
  await drop(chair("Table 1", 1), await middle(table("Table 2")));
  await expect(table("Table 2")).toHaveAccessibleName("Table 2, 2 of 4 seats taken");
  // Too many people for the table: nothing changes.
  await drop(button(page, /^Kamala Silva/), await middle(table("Table 2")));
  await expect(page.getByText("Kamala Silva needs 3 seats, but Table 2 has 2 left.")).toBeVisible();
  await button(page, "OK").click();
  // Back to the list.
  await drop(chair("Table 2", 1), await middle(button(page, /^Unseated/)));
  await expect(table("Table 2")).toHaveAccessibleName("Table 2, 0 of 4 seats taken");
  await undo.click();
  await expect(table("Table 2")).toHaveAccessibleName("Table 2, 2 of 4 seats taken");
  await expect.poll(async () => (await saved(page, id)).filter((line) => line.startsWith("Table 2,Nimal"))).toHaveLength(1);

  // Drag an area from the tray onto the floor. Then move it, change its size, and move a table.
  await button(page, /^Add$/).click();
  const floor = (await page.locator("[data-floor-view]").boundingBox())!;
  await drop(button(page, /^Add Dance floor/), { x: floor.x + 300, y: floor.y + 400 });
  const area = button(page, "Dance floor, area");
  await expect(area).toBeVisible();
  await expect(page.getByText("Dance floor added.")).toBeVisible();
  await button(page, "OK").click();
  const before = (await area.boundingBox())!;
  await drop(area, { x: before.x + before.width / 2 + 64, y: before.y + before.height / 2 + 96 });
  await expect.poll(async () => { const now = (await area.boundingBox())!; return [now.x - before.x, now.y - before.y]; }).toEqual([64, 96]);
  await area.click(); // chosen: now it has a handle
  const corner = page.getByTitle("Drag to change the size");
  const handle = await middle(corner);
  await drop(corner, { x: handle.x + 48, y: handle.y + 32 });
  await expect.poll(async () => { const now = (await area.boundingBox())!; return [now.width - before.width, now.height - before.height]; }).toEqual([48, 32]);
  const start = (await table("Table 1").boundingBox())!;
  await drop(table("Table 1"), { x: start.x + start.width / 2 + 32, y: start.y + start.height / 2 + 160 });
  await expect.poll(async () => { const now = (await table("Table 1").boundingBox())!; return [now.x - start.x, now.y - start.y]; }).toEqual([32, 160]);
  await expect(page.getByText("0 of 4 seats taken")).toHaveCount(0); // letting go is not a tap
  await button(page, "Done").click();

  // Seat everyone, then undo it in one step.
  await page.getByRole("button", { name: "Guests", exact: true }).click();
  await expect(undo).toBeEnabled();
  await button(page, "Seat guests").click();
  await expect(page.getByText("2 invitations seated.")).toBeVisible();
  await expect(button(page, "Unseated (0)")).toBeVisible();
  await expect(undo).toBeEnabled();
  await undo.click();
  await expect(button(page, "Unseated (4)")).toBeVisible();

  // Edit the shape and group; remove the table and bring it back with its guests.
  await table("Table 2").click();
  await button(page, "One seat more").click();
  await expect(table("Table 2")).toHaveAccessibleName("Table 2, 2 of 5 seats taken");
  await button(page, "One seat less").click();
  await expect(table("Table 2")).toHaveAccessibleName("Table 2, 2 of 4 seats taken");
  await button(page, "Edit").click();
  await field(page, "Table name").fill("Family");
  await field(page, "Group (optional)").fill("Bride's family");
  await button(page, "Long").click();
  await button(page, "Save table").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await button(page, "Turn").click();
  await button(page, "Delete").click();
  await expect(table("Family")).toHaveCount(0);
  await expect(undo).toBeEnabled();
  await undo.click();
  await expect(table("Family")).toHaveAccessibleName("Family, 2 of 4 seats taken");
  await area.click();
  await button(page, "Edit").click();
  await field(page, "Name").fill("Stage");
  await button(page, "Save area").click();
  await expect(button(page, "Stage, area")).toBeVisible();

  await button(page, "Done").click();
  await expect(undo).toBeEnabled();

  // It is all still there after opening the page again, and on paper.
  await page.reload();
  await button(page, /^List$/).click();
  await expect(page.getByText("Bride's family, long")).toBeVisible();
  await button(page, "Floor plan").click();
  const again = (await button(page, "Stage, area").boundingBox())!;
  expect([again.width - before.width, again.height - before.height]).toEqual([48, 32]);
  await page.getByRole("link", { name: "Print or PDF" }).click();
  await expect(page.getByRole("img", { name: "Floor plan" }).getByText("Stage")).toBeVisible();
  expect(errors).toEqual([]);
});

test("seating chart on a phone: press and hold to drag, or tap", async ({ page }) => {
  test.setTimeout(60_000);
  const id = await hall(page, "finger");
  await expectFitsPhone(page);
  const finger = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x = 0, y = 0) => finger.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const press = async (from: { x: number; y: number }, to: { x: number; y: number }, hold: number) => {
    await touch("touchStart", from.x, from.y);
    await page.waitForTimeout(hold);
    for (let i = 1; i <= 8; i++) await touch("touchMove", from.x + ((to.x - from.x) * i) / 8, from.y + ((to.y - from.y) * i) / 8);
    await touch("touchEnd");
  };
  const middle = async (item: ReturnType<typeof button>) => { const box = (await item.boundingBox())!; return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; };

  // Tap a guest, then a chair in the list. Then take them off.
  await button(page, /^List$/).tap();
  await button(page, /^Sunil/).tap();
  await expectFitsPhone(page);
  await button(page, "Chair 2 at Table 1, for Sunil").tap();
  await expect(button(page, "Unseated (5)")).toBeVisible();
  await expect.poll(() => saved(page, id)).toContainEqual("Table 1,Sunil,1,,2,");
  await button(page, "Take Sunil off Table 1").tap();
  await expect(button(page, "Unseated (6)")).toBeVisible();

  await button(page, "Floor plan").tap();
  await expectFitsPhone(page);
  const table = page.getByRole("button", { name: /^Table 1, / });
  await button(page, "Show at 100%").tap();
  await page.evaluate(() => document.querySelector('[data-drop^="table:"]')!.scrollIntoView({ block: "center" }));
  // A quick swipe scrolls and moves nothing. Press and hold moves the table.
  const place = () => table.evaluate((el) => [parseFloat(el.parentElement!.style.left), parseFloat(el.parentElement!.style.top)]);
  const first = await place();
  const from = await middle(table);
  await press(from, { x: from.x, y: from.y - 60 }, 0);
  await page.waitForTimeout(500);
  expect(await place()).toEqual(first);
  await page.evaluate(() => document.querySelector('[data-drop^="table:"]')!.scrollIntoView({ block: "center" }));
  const held = await middle(table);
  await press(held, { x: held.x + 48, y: held.y + 64 }, 500);
  await expect.poll(place).toEqual([first[0] + 3, first[1] + 4]);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // A tap chooses it. Then a finger moves it at once, without holding.
  await table.tap();
  await expect(button(page, "One seat more")).toBeVisible();
  await expectFitsPhone(page);
  const now = await middle(table);
  await press(now, { x: now.x + 32, y: now.y - 32 }, 0);
  await expect.poll(place).toEqual([first[0] + 5, first[1] + 2]);
  await button(page, "Edit").tap();
  await expect(field(page, "Table name")).toHaveValue("Table 1");
  await expectFitsPhone(page);
  await button(page, "Close").tap();
  await button(page, "Done").tap();

  // Two fingers zoom the hall, not the page.
  const middleOf = (await page.locator("[data-floor-view]").boundingBox())!;
  const [x, y] = [middleOf.x + 160, middleOf.y + 200];
  const two = (type: "touchStart" | "touchMove", gap: number) => finger.send("Input.dispatchTouchEvent", { type, touchPoints: [{ x: x - gap, y, id: 0 }, { x: x + gap, y, id: 1 }] });
  await two("touchStart", 80);
  for (const gap of [70, 60, 50, 40]) await two("touchMove", gap);
  await touch("touchEnd");
  await expect(button(page, "Show at 100%")).toHaveText("50%");
  expect(await place()).toEqual([first[0] + 5, first[1] + 2]);

  // A ready hall: poruwa and more, and tables keep their guests. It fits the screen, and so does full screen.
  await button(page, "Hall designs").tap();
  await field(page, "Tables").fill("8");
  await expectFitsPhone(page);
  await button(page, "Use this design").tap();
  await expect(button(page, "Poruwa, area")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Table 8, 0 of 10/ })).toBeVisible();
  expect(await page.locator("[data-floor-view]").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await expectFitsPhone(page);
  // A small thing from far away: the finger lands beside it.
  const lamp = (await button(page, "Oil lamp, area").boundingBox())!;
  await page.touchscreen.tap(lamp.x - 8, lamp.y + 8);
  await expect(page.getByText("3 × 3 ft").first()).toBeVisible();
  await button(page, "Done").tap();
  await button(page, "Full screen").tap();
  await expect(button(page, "Close full screen")).toBeVisible();
  await expectFitsPhone(page);
  await page.waitForTimeout(300);
  await button(page, /^Sunil/).tap();
  await page.getByRole("button", { name: /^Seat Sunil at Table 8,/ }).tap();
  await expect.poll(async () => (await saved(page, id)).filter((line) => line.startsWith("Table 8,Sunil"))).toHaveLength(1);
  await page.reload();
  await expect(button(page, "Poruwa, area")).toBeVisible();
});
