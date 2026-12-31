// Starts a customer's own design from an existing one:
// npm run new-design -- wv-a1b2c3 wedding/araliya
import { cp, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { buildTemplates, CATEGORIES } from "./build-templates.mjs";

const [code = "", from = ""] = process.argv.slice(2);
const root = process.cwd();
const category = from.split("/")[0];
const source = path.join(root, "templates", from);
const target = path.join(root, "templates/custom", code);
const exists = (file) => stat(file).then(() => true, () => false);
const stop = (message) => { console.error(message); process.exit(1); };

if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(code)) stop("Use the code from the admin page: npm run new-design -- wv-a1b2c3 wedding/araliya");
if (!CATEGORIES.includes(category) || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(from) || !(await exists(path.join(source, "Template.tsx")))) stop(`There is no design called "${from}". Look in the templates folder, for example wedding/araliya.`);
if (await exists(target)) stop(`templates/custom/${code} already exists, so nothing was changed.`);

await cp(source, target, { recursive: true });
const config = path.join(target, "config.ts");
const text = (await readFile(config, "utf8"))
  .replace('import type { TemplateConfig }', 'import type { CustomTemplateConfig }')
  .replace("const config: TemplateConfig = {", `const config: CustomTemplateConfig = {\n  category: "${category}",`)
  .replace(/name: ".*"/, 'name: "Your own design"');
await writeFile(config, text);
await buildTemplates(root);
console.log(`Made templates/custom/${code}. Change Template.tsx (layout), art.tsx (drawings) and config.ts (name and colours).
See it with sample details while "npm run dev" runs: http://localhost:3000/preview/custom/${code}/en
Take its picture when it is finished: npm run thumbnails -- custom/${code}`);
