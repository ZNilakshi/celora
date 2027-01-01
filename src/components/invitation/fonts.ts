import { Bodoni_Moda, Italiana, Josefin_Sans, Newsreader, Pinyon_Script } from "next/font/google";

// Lettering for single designs. Not preloaded: a guest downloads only the one that their invitation uses.
// A design turns it on for its .font-display words, for example: className={`${bodoni.variable} [--face-display:var(--font-bodoni)]`}.
// Sinhala and Tamil letters always come from the fonts in the root layout.
export const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"], preload: false });
export const italiana = Italiana({ variable: "--font-italiana", subsets: ["latin"], weight: "400", preload: false });
export const josefin = Josefin_Sans({ variable: "--font-josefin", subsets: ["latin"], preload: false });
export const newsreader = Newsreader({ variable: "--font-news", subsets: ["latin"], axes: ["opsz"], preload: false });
export const pinyon = Pinyon_Script({ variable: "--font-pinyon", subsets: ["latin"], weight: "400", preload: false });
