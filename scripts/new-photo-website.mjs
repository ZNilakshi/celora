// Starts a customer's photo website from one of the examples:
// npm run new-photo-website -- ph-a1b2c3 newborn
import { cp, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { buildTemplates } from "./build-templates.mjs";

const [code = "", from = ""] = process.argv.slice(2);
const root = process.cwd();
const samples = path.join(root, "templates/photo-samples");
const target = path.join(root, "templates/photo-websites", code);
const stop = (message) => { console.error(message); process.exit(1); };
const kinds = (await readdir(samples, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name);

if (!/^ph-[a-f0-9]{6}$/.test(code)) stop("Use the command from the admin page, such as: npm run new-photo-website -- ph-a1b2c3 newborn");
if (!kinds.includes(from)) stop(`Add the example to start from after the code: ${kinds.join(", ")}.`);
if (await stat(target).then(() => true, () => false)) stop(`templates/photo-websites/${code} already exists, so nothing was changed.`);

await cp(path.join(samples, from), target, { recursive: true });
await buildTemplates(root);
console.log(`Made templates/photo-websites/${code}.
1. Change the names, dates and text in words.ts. Change the layout and colours in Site.tsx.
2. Look at it: Admin, Photo websites, this customer, "Preview the website".
3. Set ready to true in words.ts, then choose Published on the same admin page.`);
