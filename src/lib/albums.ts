/** Sample photo websites. They are examples to look at, not templates to choose: our team makes each one in the customer's own theme. */
export type AlbumSample = { slug: AlbumSlug; name: string; description: string; /** The quiet ground behind it. */ tint: string; /** Prices exist only for wedding albums (`ALBUM_PACKAGES`). */ priced: boolean; /** What the four pictures in public/photo-pages show (scripts/make-photo-pages.mjs). */ pages: readonly [string, string, string, string] };
export const ALBUM_SLUGS = ["wedding", "wedding-pre-shoot", "newborn", "pregnancy"] as const;
export type AlbumSlug = (typeof ALBUM_SLUGS)[number];

export const ALBUM_SAMPLES: readonly AlbumSample[] = [
  { slug: "wedding", tint: "#e9e7de", name: "Wedding", description: "Your wedding day on one website, from the first lamp to the last dance.", priced: true, pages: ["The first page", "The ceremony", "The party", "Space for your own photos"] },
  { slug: "wedding-pre-shoot", tint: "#dae4e4", name: "Wedding and pre-shoot", description: "Two chapters: your pre-shoot first, then the wedding day.", priced: true, pages: ["The first page", "The pre-shoot", "The wedding day", "Space for your own photos"] },
  { slug: "newborn", tint: "#dfe9f2", name: "Newborn baby", description: "The first days, with the name, the birth details and the first photos.", priced: false, pages: ["The first page", "My first days", "Small moments", "A note, and space for your own photos"] },
  { slug: "pregnancy", tint: "#e0e8da", name: "Pregnancy shoot", description: "The months of waiting, told in photos from early days to nearly there.", priced: false, pages: ["The first page", "Month by month", "Nearly there", "Space for your own photos"] },
];
/** A picture of one place in an example website. */
export const albumPage = (slug: AlbumSlug, page: number, screen: "page" | "phone" = "page") => `/photo-pages/${slug}/${screen}-${page + 1}.jpg`;
export const albumTitle = (slug: AlbumSlug) => ALBUM_SAMPLES.find((sample) => sample.slug === slug)!.name;

export const ALBUM_STAGES = ["new", "contacted", "making", "published"] as const;
export type AlbumStage = (typeof ALBUM_STAGES)[number];
export const ALBUM_STAGE_LABELS: Record<AlbumStage, string> = { new: "New", contacted: "Contacted", making: "In progress", published: "Published" };
/** What the customer reads. */
export const ALBUM_STEPS = ["Request", "Details", "Making", "Live"] as const;
export const ALBUM_NEWS: Record<AlbumStage, string> = {
  new: "We have your request. We will contact you soon.",
  contacted: "We are agreeing on the details and the payment with you.",
  making: "We are making your website.",
  published: "Your website is live. Share it with your family and friends.",
};
export const ALBUM_NEXT: Record<AlbumStage, string[]> = {
  new: ["We contact you about your theme and the payment. Do not pay before that.", "You can add your photos here now, or later."],
  contacted: ["Add your photos here, if you have not done that yet.", "When the details are agreed, we start making your website."],
  making: ["We send news here.", "When it is ready, the link appears on this page."],
  published: ["Write to us here if something is not right."],
};
export type AlbumMessage = { id: string; by: "team" | "customer"; text: string; at: string };
export type AlbumView = {
  id: string; title: string; stage: AlbumStage; maxPhotos: number; /** Only wedding albums have a set price. */ price?: number; phone: string; websiteUrl?: string;
  /** Oldest first. */ photos: string[]; /** Newest first. */ updates: AlbumMessage[];
};
