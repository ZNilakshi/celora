import { Abhaya_Libre, Arima, Baloo_Thambi_2, Bodoni_Moda, Catamaran, Dancing_Script, Gemunu_Libre, Italiana, Josefin_Sans, Kavivanar, Maname, Newsreader, Noto_Serif_Sinhala, Noto_Serif_Tamil, Pinyon_Script, Playfair_Display, Stick_No_Bills, Tiro_Tamil, Yaldevi } from "next/font/google";
import type { Language } from "@/lib/invitation";
import type { Lettering, LetteringOf } from "@/lib/lettering";

// Lettering for single designs. Not preloaded: a guest downloads only the one that their invitation uses.
// A design turns it on for its .font-display words, for example: className={`${bodoni.variable} [--face-display:var(--font-bodoni)]`}.
// Sinhala and Tamil letters come from the fonts in the root layout, or from what the host chose below.
export const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"], preload: false });
export const italiana = Italiana({ variable: "--font-italiana", subsets: ["latin"], weight: "400", preload: false });
export const josefin = Josefin_Sans({ variable: "--font-josefin", subsets: ["latin"], preload: false });
export const newsreader = Newsreader({ variable: "--font-news", subsets: ["latin"], axes: ["opsz"], preload: false });
export const pinyon = Pinyon_Script({ variable: "--font-pinyon", subsets: ["latin"], weight: "400", preload: false });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], preload: false });
const dancing = Dancing_Script({ variable: "--font-dancing", subsets: ["latin"], preload: false });

const notoSinhala = Noto_Serif_Sinhala({ variable: "--font-noto-sinhala", subsets: ["sinhala"], preload: false });
const abhaya = Abhaya_Libre({ variable: "--font-abhaya", subsets: ["sinhala"], weight: ["400", "600"], preload: false });
const yaldevi = Yaldevi({ variable: "--font-yaldevi", subsets: ["sinhala"], preload: false });
const maname = Maname({ variable: "--font-maname", subsets: ["sinhala"], weight: "400", preload: false });
const gemunu = Gemunu_Libre({ variable: "--font-gemunu", subsets: ["sinhala"], preload: false });
const stick = Stick_No_Bills({ variable: "--font-stick", subsets: ["sinhala"], preload: false });
const notoTamil = Noto_Serif_Tamil({ variable: "--font-noto-tamil", subsets: ["tamil"], preload: false });
const tiro = Tiro_Tamil({ variable: "--font-tiro", subsets: ["tamil"], weight: "400", preload: false });
const arima = Arima({ variable: "--font-arima", subsets: ["tamil"], preload: false });
const catamaran = Catamaran({ variable: "--font-catamaran", subsets: ["tamil"], preload: false });
const baloo = Baloo_Thambi_2({ variable: "--font-baloo", subsets: ["tamil"], preload: false });
const kavivanar = Kavivanar({ variable: "--font-kavivanar", subsets: ["tamil"], weight: "400", preload: false });

type Font = { className: string; variable: string };
const of = (font: { variable: string }, variable: string): Font => ({ className: font.variable, variable });
/** What the host can choose. */
const LETTERS: { [L in Language]: Record<LetteringOf<L>, Font> } = {
  en: {
    classic: { className: "", variable: "--font-marcellus" }, // from the root layout
    elegant: of(bodoni, "--font-bodoni"), romantic: of(playfair, "--font-playfair"), soft: of(newsreader, "--font-news"), fine: of(italiana, "--font-italiana"),
    modern: of(josefin, "--font-josefin"), script: of(pinyon, "--font-pinyon"), hand: of(dancing, "--font-dancing"),
  },
  si: { "si-classic": of(notoSinhala, "--font-noto-sinhala"), "si-book": of(abhaya, "--font-abhaya"), "si-round": of(yaldevi, "--font-yaldevi"), "si-soft": of(maname, "--font-maname"), "si-narrow": of(gemunu, "--font-gemunu"), "si-poster": of(stick, "--font-stick") },
  ta: { "ta-classic": of(notoTamil, "--font-noto-tamil"), "ta-book": of(tiro, "--font-tiro"), "ta-soft": of(arima, "--font-arima"), "ta-modern": of(catamaran, "--font-catamaran"), "ta-round": of(baloo, "--font-baloo"), "ta-hand": of(kavivanar, "--font-kavivanar") },
};
const OWN: Record<Language, string> = { en: "--own-display", si: "--own-sinhala", ta: "--own-tamil" };

/** The chosen lettering. It wins over the lettering of the design (.font-display in globals.css). */
export function lettersOf(chosen: Lettering = {}): { className: string; style: Record<string, string> } {
  const fonts = (Object.keys(OWN) as Language[]).flatMap((language) => {
    const id = chosen[language];
    return id ? [{ own: OWN[language], ...(LETTERS[language] as Record<string, Font>)[id] }] : [];
  });
  return { className: fonts.map((font) => font.className).join(" "), style: Object.fromEntries(fonts.map((font) => [font.own, `var(${font.variable})`])) };
}
