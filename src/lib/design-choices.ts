import type { TemplateCategory } from "@/lib/templates";

/** How the page of one answer looks. The top is in design-hero.tsx, and the cards are in design-card.tsx. */
export type DesignLook = "wedding" | "homecoming" | "both" | "birthday" | "corporate" | "baby-shower" | "all";

/** The answers to "What are you looking for?" on the Designs page. Each has a page of its own: /designs/<slug>. */
export const DESIGN_CHOICES: readonly { slug: DesignLook; name: string; title: string; /** Which designs. */ groups: TemplateCategory[]; /** Designs that stand beside the answer. */ pictures: string[]; text: string }[] = [
  { slug: "wedding", name: "Wedding", title: "Wedding designs", groups: ["wedding"], pictures: ["wedding/araliya"], text: "Tap a design to look inside. You can change your design later." },
  { slug: "homecoming", name: "Homecoming", title: "Homecoming designs", groups: ["wedding"], pictures: ["wedding/midnight"], text: "Evening designs come first. Tap one to look inside." },
  { slug: "both", name: "Both", title: "Wedding and homecoming designs", groups: ["wedding"], pictures: ["wedding/araliya", "wedding/nil-manel"], text: "Two designs that look good together. Start with the wedding, and add the homecoming later." },
  { slug: "birthday", name: "Birthday", title: "Birthday designs", groups: ["birthday"], pictures: ["birthday/monara"], text: "For a first birthday, a 21st or a 50th. Tap a design to look inside." },
  { slug: "corporate", name: "Corporate", title: "Corporate designs", groups: ["corporate"], pictures: ["corporate/meridian"], text: "For dinners, partner days and family days. They work on phones and computers." },
  { slug: "baby-shower", name: "Baby shower", title: "Baby shower designs", groups: ["baby-shower"], pictures: ["baby-shower/kedella"], text: "Soft designs to welcome the little one. Tap a design to look inside." },
  { slug: "all", name: "Show me all", title: "All designs", groups: ["wedding", "birthday", "corporate", "baby-shower"], pictures: ["birthday/sarungal", "wedding/poruwa-gold", "baby-shower/sihina"], text: "Choose a kind of event, or look at everything." },
];

/** The homecoming page starts with these: dark and festive designs for the evening. */
export const EVENING_FIRST = ["tulip-night", "midnight", "nil-manel", "poruwa-gold", "muhuda", "gokkola"];

/** A wedding design and a homecoming design that look good together. */
export const PAIRS: readonly (readonly [wedding: string, homecoming: string])[] = [
  ["tulip-garden", "tulip-night"], ["araliya", "nil-manel"], ["muhuda", "midnight"], ["gokkola", "poruwa-gold"],
  ["nelum", "araliya"], ["beeralu", "ivory-minimal"], ["sudu-tulip", "tulip-garden"], ["sandakada", "gokkola"],
];
