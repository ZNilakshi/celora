import { Hanken_Grotesk, Newsreader } from "next/font/google";

// Kept out of the root layout, so guests who open an invitation do not download these.
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"], axes: ["opsz"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });

/** The type of our own pages. Put it on the outermost element. See .site-type in globals.css. */
export const siteType = `site-type ${newsreader.variable} ${hanken.variable}`;
