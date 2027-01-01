import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { templateColours } from "@/generated/template-colours";
import { luminance, themeVariables, THEMES } from "@/lib/colour-theme";

function contrast(a: string, b: string) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

it("keeps every colour of every design as bright as it was, so words stay easy to read", () => {
  const themes = [...THEMES, { main: "#ff0000", accent: "#00ff00" }, { main: "#000000", accent: "#ffffff" }];
  for (const [id, { colours }] of Object.entries(templateColours)) {
    expect(colours.length, id).toBeGreaterThan(5);
    for (const theme of themes) for (const [name, now] of Object.entries(themeVariables(id, theme))) {
      expect(now).toMatch(/^#[0-9a-f]{6}$/);
      expect(contrast(now, name.replace("--c", "#")), `${id} ${name} ${now}`).toBeLessThan(1.06);
    }
  }
});

it("gives a design the chosen tone", () => {
  const navy = themeVariables("wedding/araliya", { main: "#24407a", accent: "#c79a3b" });
  const [r, , b] = [1, 3, 5].map((at) => parseInt(navy["--c1d5136"].slice(at, at + 2), 16));
  expect(b).toBeGreaterThan(r);
});

it("finds every colour in the designs", () => {
  for (const kind of ["wedding", "birthday", "corporate", "baby-shower", "custom"]) for (const slug of readdirSync(`templates/${kind}`).filter((name) => !name.startsWith("."))) for (const file of ["Template.tsx", "art.tsx"]) {
    let text = "";
    try { text = readFileSync(`templates/${kind}/${slug}/${file}`, "utf8"); } catch { continue; }
    expect(text.replace(/var\(--c[0-9a-f]{6},#[0-9a-fA-F]{6}\)/g, "").match(/#[0-9a-fA-F]{6}\b/g), `${kind}/${slug}/${file}: write colours as var(--cdcead6,#dcead6)`).toBeNull();
  }
});
