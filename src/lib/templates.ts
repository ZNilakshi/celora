import type { ComponentType, ReactNode } from "react";
import type { InvitationData } from "@/lib/invitation";

/** Homecoming uses the wedding templates, so it has no category of its own. */
export const TEMPLATE_CATEGORIES = ["wedding", "birthday", "corporate", "baby-shower"] as const;
export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<TemplateCategory, string> = {
  wedding: "Wedding",
  birthday: "Birthday",
  corporate: "Corporate",
  "baby-shower": "Baby Shower",
};

export type TemplateTheme = "floral" | "minimal" | "traditional" | "dark" | "playful";

/** What each template's config.ts exports as default. */
export type TemplateConfig = {
  name: string;
  theme: TemplateTheme;
  description: string;
  colours: { background: string; ink: string; accent: string; /** For colour themes, when the largest part is not the background: what takes the first and the second colour. */ themeMain?: string; themeAccent?: string };
};

/** A design made for one customer. Its config.ts also says which kind of event it is for. */
export type CustomTemplateConfig = TemplateConfig & { category: TemplateCategory };

export type TemplateEntry = TemplateConfig & {
  /** "<category>/<folder>", for example "wedding/araliya", or "custom/<code>" for one customer's design. */
  id: string;
  category: TemplateCategory;
  slug: string;
  thumbnail: string;
  /** How it looks on a computer. */
  wide?: string;
  /** A screen from further down the invitation. */
  inside?: string;
};

export type TemplateProps = {
  data: InvitationData;
  /** False on the shared link, where we do not know who the guest is, and once the event has started. */
  showReply?: boolean;
  /** Shown below the invitation: the guest's table, photos and other events. */
  extra?: ReactNode;
};
export type TemplateModule = { default: ComponentType<TemplateProps> };
