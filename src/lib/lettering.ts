import type { Language } from "@/lib/invitation";

/** Lettering for the names and headings that a host can choose, for each alphabet. The fonts are in components/invitation/fonts.ts. */
export const LETTERING = {
  en: { classic: "Classic", elegant: "Elegant", romantic: "Romantic", soft: "Soft", fine: "Fine", modern: "Modern", script: "Calligraphy", hand: "Handwriting" },
  si: { "si-classic": "Classic", "si-book": "Traditional", "si-round": "Round", "si-soft": "Soft", "si-narrow": "Modern", "si-poster": "Poster" },
  ta: { "ta-classic": "Classic", "ta-book": "Traditional", "ta-soft": "Soft", "ta-modern": "Modern", "ta-round": "Round", "ta-hand": "Handwriting" },
} as const satisfies Record<Language, Record<string, string>>;
export type LetteringOf<L extends Language> = Extract<keyof (typeof LETTERING)[L], string>;
/** One choice for each alphabet. What is missing has the lettering of the design. */
export type Lettering = { [L in Language]?: LetteringOf<L> };
export const letteringIds = <L extends Language>(language: L) => Object.keys(LETTERING[language]) as [LetteringOf<L>, ...LetteringOf<L>[]];
