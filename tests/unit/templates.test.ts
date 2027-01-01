import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { buildTemplates, CATEGORIES, scanTemplates } from "../../scripts/build-templates.mjs";
import { templates } from "@/generated/templates";
import { TEMPLATE_CATEGORIES } from "@/lib/templates";

const source = path.resolve("templates/wedding/araliya");
let root: string;
beforeEach(async () => {
  root = await mkdtemp(path.join(os.tmpdir(), "celora-"));
});
afterEach(() => rm(root, { recursive: true }));

test("the gallery holds every design, with at least three for each kind of event", () => {
  expect(templates.map((t) => t.id)).toEqual([
    "wedding/araliya", "wedding/beeralu", "wedding/gokkola", "wedding/ivory-minimal", "wedding/midnight", "wedding/muhuda", "wedding/nelum",
    "wedding/nil-manel", "wedding/poruwa-gold", "wedding/sandakada", "wedding/sudu-tulip", "wedding/tulip-garden", "wedding/tulip-night", "birthday/monara", "birthday/rae-eliya", "birthday/sarungal",
    "corporate/kandukara", "corporate/meridian", "corporate/sandhya", "baby-shower/kedella", "baby-shower/punchi-ali", "baby-shower/sihina",
  ]);
  expect(new Set(templates.map((t) => t.name)).size).toBe(templates.length);
});

test("script and app agree on categories", () => {
  expect(CATEGORIES).toEqual([...TEMPLATE_CATEGORIES]);
});

test("a new folder is registered with no other change", async () => {
  await cp(source, path.join(root, "templates/birthday/balloons"), { recursive: true });
  await buildTemplates(root);
  expect(await readFile(path.join(root, "src/generated/templates.ts"), "utf8")).toContain('id: "birthday/balloons"');
  expect(await readFile(path.join(root, "src/generated/template-components.ts"), "utf8")).toContain("@templates/birthday/balloons/Template");
  expect(await readFile(path.join(root, "src/generated/template-loaders.ts"), "utf8")).toContain("@templates/birthday/balloons/Template");
  const picture = async () => (await readFile(path.join(root, "src/generated/templates.ts"), "utf8")).match(/template-thumbnails\/birthday-balloons-\w{8}\.jpg/)![0];
  const before = await picture();
  expect((await readFile(path.join(root, "public", before))).length).toBeGreaterThan(0);
  // A new picture gets a new address, so browsers do not keep the old one.
  await writeFile(path.join(root, "templates/birthday/balloons/thumbnail.jpg"), "another picture");
  await buildTemplates(root);
  expect(await picture()).not.toBe(before);
});

test("customers' custom designs stay out of the gallery", async () => {
  await cp(source, path.join(root, "templates/custom/nethmi-kavindu"), { recursive: true });
  expect(await scanTemplates(path.join(root, "templates"))).toEqual([]);
  await buildTemplates(root);
  // The website can show it, but the list that browsers get does not have it.
  expect(await readFile(path.join(root, "src/generated/templates.ts"), "utf8")).not.toContain("nethmi-kavindu");
  expect(await readFile(path.join(root, "src/generated/custom-templates.ts"), "utf8")).toContain('id: "custom/nethmi-kavindu"');
  expect(await readFile(path.join(root, "src/generated/template-components.ts"), "utf8")).toContain("custom/nethmi-kavindu");
});

test("an incomplete folder stops the build with a clear message", async () => {
  await mkdir(path.join(root, "templates/wedding/half-done"), { recursive: true });
  await expect(scanTemplates(path.join(root, "templates"))).rejects.toThrow("half-done: Template.tsx is missing");
});
