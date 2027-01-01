import type { EventType } from "@/lib/invitation";

/** The answers to "What are you looking for?" on the Designs page. Each has a page of its own: /designs/<slug>. */
export const DESIGN_CHOICES: readonly { slug: string; name: string; title: string; /** One row of designs for each. */ events: EventType[]; /** Designs that stand beside the answer. */ pictures: string[]; text?: string }[] = [
  { slug: "wedding", name: "Wedding", title: "Wedding designs", events: ["wedding"], pictures: ["wedding/araliya"] },
  { slug: "homecoming", name: "Homecoming", title: "Homecoming designs", events: ["homecoming"], pictures: ["wedding/nil-manel"] },
  { slug: "both", name: "Both", title: "Wedding and homecoming designs", events: ["wedding", "homecoming"], pictures: ["wedding/araliya", "wedding/nil-manel"], text: "Choose one for the wedding now. You can add the homecoming later, with its own design." },
  { slug: "birthday", name: "Birthday", title: "Birthday designs", events: ["birthday"], pictures: ["birthday/monara"] },
  { slug: "corporate", name: "Corporate", title: "Corporate designs", events: ["corporate"], pictures: ["corporate/meridian"] },
  { slug: "baby-shower", name: "Baby shower", title: "Baby shower designs", events: ["baby-shower"], pictures: ["baby-shower/kedella"] },
  { slug: "all", name: "Show me all", title: "All designs", events: ["wedding", "homecoming", "birthday", "corporate", "baby-shower"], pictures: ["birthday/sarungal", "wedding/poruwa-gold", "baby-shower/sihina"] },
];
