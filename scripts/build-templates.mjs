// Scans templates/<category>/<name>/ and writes the template registry, so a new
// folder appears in the gallery with no other code changes. Runs before dev,
// build and test. Customers' own designs in templates/custom/ are registered
// separately and stay out of the gallery.
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const CATEGORIES = ["wedding", "birthday", "corporate", "baby-shower"];
const REQUIRED_FILES = ["Template.tsx", "config.ts", "thumbnail.jpg"];

const exists = (file) => stat(file).then(() => true, () => false);

/** Designs for one customer each. The website can show them, but the gallery never lists them. */
export const scanCustom = (templatesDir) => scanTemplates(templatesDir, ["custom"]);

export async function scanTemplates(templatesDir, categories = CATEGORIES) {
  const found = [];
  for (const category of categories) {
    const dir = path.join(templatesDir, category);
    if (!(await exists(dir))) continue;
    const folders = (await readdir(dir, { withFileTypes: true })).filter((entry) => entry.isDirectory());
    for (const { name } of folders.sort((a, b) => a.name.localeCompare(b.name))) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
        throw new Error(`templates/${category}/${name}: use lower-case letters, numbers and dashes in the folder name`);
      }
      for (const file of REQUIRED_FILES) {
        if (!(await exists(path.join(dir, name, file)))) {
          throw new Error(`templates/${category}/${name}: ${file} is missing`);
        }
      }
      found.push({ category, slug: name });
    }
  }
  return found;
}

/** Finished photo websites, one folder for each customer. */
export async function scanPhotoWebsites(templatesDir) {
  const dir = path.join(templatesDir, "photo-websites");
  if (!(await exists(dir))) return [];
  const codes = (await readdir(dir, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  for (const code of codes) {
    if (!/^ph-[a-f0-9]{6}$/.test(code)) throw new Error(`templates/photo-websites/${code}: the folder name must be the code from the admin page, such as ph-a1b2c3`);
    for (const file of ["Site.tsx", "words.ts"]) if (!(await exists(path.join(dir, code, file)))) throw new Error(`templates/photo-websites/${code}: ${file} is missing`);
  }
  return codes;
}

export function renderPhotoSites(codes) {
  const lines = ["// Written by scripts/build-templates.mjs. Do not edit.", 'import type { ComponentType } from "react";', 'import type { PhotoSiteProps } from "@/lib/photo-site";'];
  codes.forEach((code, i) => lines.push(`import Site${i} from "@templates/photo-websites/${code}/Site";`));
  lines.push("", "export const photoSites: Record<string, ComponentType<PhotoSiteProps>> = {", ...codes.map((code, i) => `  "${code}": Site${i},`), "};", "");
  return lines.join("\n");
}

export function renderPhotoWords(codes) {
  const lines = ["// Written by scripts/build-templates.mjs. Do not edit. For the server only.", 'import type { PhotoSiteWords } from "@/lib/photo-site";'];
  codes.forEach((code, i) => lines.push(`import { words as words${i} } from "@templates/photo-websites/${code}/words";`));
  lines.push("", "export const photoWords: Record<string, PhotoSiteWords> = {", ...codes.map((code, i) => `  "${code}": words${i},`), "};", "");
  return lines.join("\n");
}

export function renderRegistry(templates) {
  const lines = ["// Written by scripts/build-templates.mjs. Do not edit.", 'import type { TemplateEntry } from "@/lib/templates";'];
  templates.forEach((t, i) => lines.push(`import config${i} from "@templates/${t.category}/${t.slug}/config";`));
  lines.push("", "export const templates: TemplateEntry[] = [");
  templates.forEach((t, i) =>
    lines.push(
      `  { ...config${i}, id: "${t.category}/${t.slug}", category: "${t.category}", slug: "${t.slug}", thumbnail: "/template-thumbnails/${t.picture}"${["wide", "inside"].map((view) => (t[view] ? `, ${view}: "/template-thumbnails/${t[view]}"` : "")).join("")} },`,
    ),
  );
  lines.push("];", "");
  return lines.join("\n");
}

export function renderCustom(templates) {
  const lines = ["// Written by scripts/build-templates.mjs. Do not edit. For the server only.", 'import type { TemplateEntry } from "@/lib/templates";'];
  templates.forEach((t, i) => lines.push(`import config${i} from "@templates/custom/${t.slug}/config";`));
  lines.push("", "export const customTemplates: TemplateEntry[] = [");
  templates.forEach((t, i) => lines.push(`  { ...config${i}, id: "custom/${t.slug}", slug: "${t.slug}", thumbnail: "/template-thumbnails/${t.picture}" },`));
  lines.push("];", "");
  return lines.join("\n");
}

/** For server pages. Next cannot check a page whose client parts arrive through import(). */
export function renderComponents(templates) {
  const lines = [
    "// Written by scripts/build-templates.mjs. Do not edit.",
    'import type { ComponentType } from "react";',
    'import type { TemplateProps } from "@/lib/templates";',
  ];
  templates.forEach((t, i) => lines.push(`import Template${i} from "@templates/${t.category}/${t.slug}/Template";`));
  lines.push("", "export const templateComponents: Record<string, ComponentType<TemplateProps>> = {");
  templates.forEach((t, i) => lines.push(`  "${t.category}/${t.slug}": Template${i},`));
  lines.push("};", "");
  return lines.join("\n");
}

/** For the editor in the browser, which downloads only the design in use. */
export function renderLoaders(templates) {
  const lines = [
    "// Written by scripts/build-templates.mjs. Do not edit.",
    'import type { TemplateModule } from "@/lib/templates";',
    "",
    "export const templateLoaders: Record<string, () => Promise<TemplateModule>> = {",
  ];
  for (const t of templates) {
    lines.push(`  "${t.category}/${t.slug}": () => import("@templates/${t.category}/${t.slug}/Template"),`);
  }
  lines.push("};", "");
  return lines.join("\n");
}

/** Every colour a design uses, so that a host can choose others (src/lib/colour-theme.ts). In a design each one is written as var(--cdcead6,#dcead6). */
export async function readColours(dir) {
  const found = new Set();
  for (const file of (await readdir(dir)).filter((name) => name.endsWith(".tsx")).sort()) {
    for (const [, hex] of (await readFile(path.join(dir, file), "utf8")).matchAll(/var\(--c([0-9a-f]{6}),/g)) found.add(`#${hex}`);
  }
  const config = await readFile(path.join(dir, "config.ts"), "utf8");
  const colour = (name) => config.match(new RegExp(`${name}: "(#[0-9a-fA-F]{6})"`))?.[1].toLowerCase();
  return { background: colour("background"), ink: colour("ink"), accent: colour("accent"), main: colour("themeMain"), second: colour("themeAccent"), colours: [...found].sort() };
}

export function renderColours(templates) {
  const lines = ["// Written by scripts/build-templates.mjs. Do not edit.", "export const templateColours: Record<string, { background: string; ink: string; accent: string; main?: string; second?: string; colours: string[] }> = {"];
  for (const t of templates) lines.push(`  "${t.category}/${t.slug}": ${JSON.stringify(t.colours)},`);
  lines.push("};", "");
  return lines.join("\n");
}

export async function buildTemplates(root) {
  const templatesDir = path.join(root, "templates");
  const templates = await scanTemplates(templatesDir);
  const custom = await scanCustom(templatesDir);
  const all = [...templates, ...custom];
  const generated = path.join(root, "src/generated");
  const thumbnails = path.join(root, "public/template-thumbnails");
  await rm(thumbnails, { recursive: true, force: true });
  await mkdir(thumbnails, { recursive: true });
  await mkdir(generated, { recursive: true });
  for (const t of all) {
    t.colours = await readColours(path.join(templatesDir, t.category, t.slug));
    const picture = await readFile(path.join(templatesDir, t.category, t.slug, "thumbnail.jpg"));
    // A changed picture gets a new name, so no browser keeps showing the old one.
    t.picture = `${t.category}-${t.slug}-${createHash("sha256").update(picture).digest("hex").slice(0, 8)}.jpg`;
    await writeFile(path.join(thumbnails, t.picture), picture);
    // Optional: the computer view, and a screen from further down.
    for (const view of ["wide", "inside"]) {
      const more = await readFile(path.join(templatesDir, t.category, t.slug, `${view}.jpg`)).catch(() => null);
      if (!more) continue;
      t[view] = `${t.category}-${t.slug}-${view}-${createHash("sha256").update(more).digest("hex").slice(0, 8)}.jpg`;
      await writeFile(path.join(thumbnails, t[view]), more);
    }
  }
  await writeFile(path.join(generated, "templates.ts"), renderRegistry(templates));
  await writeFile(path.join(generated, "template-components.ts"), renderComponents(all));
  await writeFile(path.join(generated, "template-loaders.ts"), renderLoaders(all));
  await writeFile(path.join(generated, "template-colours.ts"), renderColours(all));
  await writeFile(path.join(generated, "custom-templates.ts"), renderCustom(custom));
  const photoWebsites = await scanPhotoWebsites(templatesDir);
  await writeFile(path.join(generated, "photo-sites.ts"), renderPhotoSites(photoWebsites));
  await writeFile(path.join(generated, "photo-words.ts"), renderPhotoWords(photoWebsites));
  return templates;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const templates = await buildTemplates(process.cwd());
  console.log(`Templates: ${templates.map((t) => `${t.category}/${t.slug}`).join(", ") || "none"}`);
}
