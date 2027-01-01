import { templateColours } from "@/generated/template-colours";

/** Two colours the host chose. The design keeps its own light and dark parts, and takes its tones from these. */
export type ColourTheme = { main: string; accent: string };

export const THEMES: readonly (ColourTheme & { name: string })[] = [
  { name: "Yellow and green", main: "#d0a11c", accent: "#5f7f35" },
  { name: "Blush and gold", main: "#c9788a", accent: "#b8862b" },
  { name: "Maroon and gold", main: "#8a1f3d", accent: "#c0963c" },
  { name: "Navy and gold", main: "#24407a", accent: "#c79a3b" },
  { name: "Emerald and gold", main: "#1d6b4c", accent: "#c79a3b" },
  { name: "Lavender and rose", main: "#7b5fb0", accent: "#c46a9a" },
  { name: "Sky and peach", main: "#3f86b5", accent: "#dd8660" },
  { name: "Teal and coral", main: "#17797c", accent: "#e0705a" },
  { name: "Peach and berry", main: "#d9774e", accent: "#9c3f63" },
  { name: "Black and white", main: "#555555", accent: "#555555" },
];

type Lch = { l: number; c: number; h: number };
const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const linear = (hex: string) => [1, 3, 5].map((at) => toLinear(parseInt(hex.slice(at, at + 2), 16) / 255));
const light = ([r, g, b]: number[]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
/** How bright a colour is for the eye, from 0 to 1. Contrast between words and ground comes from this. */
export const luminance = (hex: string) => light(linear(hex));

// Oklch: lightness, strength and tone, as people see them.
function toLch(hex: string): Lch {
  const [r, g, b] = linear(hex);
  const [x, y, z] = [0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b, 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b, 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b].map(Math.cbrt);
  const a = 1.9779984951 * x - 2.428592205 * y + 0.4505937099 * z;
  const d = 0.0259040371 * x + 0.7827717662 * y - 0.808675766 * z;
  return { l: 0.2104542553 * x + 0.793617785 * y - 0.0040720468 * z, c: Math.hypot(a, d), h: Math.atan2(d, a) };
}
function fromLch({ l, c, h }: Lch) {
  const a = c * Math.cos(h), d = c * Math.sin(h);
  const [x, y, z] = [l + 0.3963377774 * a + 0.2158037573 * d, l - 0.1055613458 * a - 0.0638541728 * d, l - 0.0894841775 * a - 1.291485548 * d].map((v) => v ** 3);
  return [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
}

/** The colour with this tone that is exactly as bright as before, so words stay as easy to read. It gets weaker when a screen cannot show it. */
function sameBrightness(target: number, strength: number, tone: number) {
  for (let c = strength; ; c = c < 0.004 ? 0 : c * 0.92) {
    let low = 0, high = 1;
    for (let i = 0; i < 22; i++) {
      const middle = (low + high) / 2;
      if (light(fromLch({ l: middle, c, h: tone })) < target) low = middle; else high = middle;
    }
    const rgb = fromLch({ l: high, c, h: tone });
    if (c === 0 || rgb.every((v) => v > -0.002 && v < 1.002)) return `#${rgb.map((v) => Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, "0")).join("")}`;
  }
}

const apart = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** Every colour of a design in the host's tones, as the variables its Template.tsx reads, such as --cdcead6. */
export function themeVariables(templateId: string, theme: ColourTheme): Record<string, string> {
  const design = templateColours[templateId];
  if (!design) return {};
  const main = toLch(theme.main), accent = toLch(theme.accent);
  const own = toLch(design.second ?? design.accent);
  // The main tone is the ground's, or the words' when the ground is white or grey.
  const ground = [design.main ?? design.background, design.ink].map(toLch).find(({ c }) => c > 0.02) ?? own;
  const oneTone = own.c < 0.02 || apart(ground.h, own.h) < 0.45;
  const colours = design.colours.map((hex) => {
    const lch = toLch(hex);
    // In a design of one tone, only what looks like its accent takes the second colour.
    const second = oneTone ? apart(own.h, lch.h) < 0.45 && lch.c > own.c * 0.7 && Math.abs(lch.l - own.l) < 0.08 : apart(own.h, lch.h) < apart(ground.h, lch.h);
    return { hex, ...lch, second };
  });
  const strongest = (second: boolean) => Math.max(0.04, ...colours.filter((colour) => colour.second === second).map(({ c }) => c));
  const scale = { main: Math.min(1.3, main.c / strongest(false)), accent: Math.min(1.3, accent.c / strongest(true)) };
  return Object.fromEntries(colours.map(({ hex, c, second }) => {
    const plain = c < 0.008; // white, black and grey stay
    return [`--c${hex.slice(1)}`, plain ? hex : sameBrightness(luminance(hex), c * (second ? scale.accent : scale.main), (second ? accent : main).h)];
  }));
}

/** What the design has without a theme, for its small sample in Studio. */
export const ownColours = (templateId: string) => templateColours[templateId] ?? { background: "#ffffff", ink: "#2b2820", accent: "#d0a11c", colours: [] };
