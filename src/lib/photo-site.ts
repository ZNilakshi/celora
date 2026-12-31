import type { SceneName } from "@/components/albums/scenes";

/** A customer's photo, or one of our drawings in its place. */
export type SitePhoto = { src: string; small: string } | { scene: SceneName };
export type PhotoSiteProps = { photos: SitePhoto[]; /** One of our examples, not a customer's website. */ sample?: boolean };
/** What every words.ts has. The rest is different for each design. */
export type PhotoSiteWords = { ready: boolean; title: string; description: string };
type Slot = { number: number; caption: string };

/** The folder and command use this code, because browsers can read folder names and names are private. */
export const photoCode = (albumId: string) => `ph-${albumId.slice(-6)}`;

/** Puts the photos in the places that words.ts gives them. `rest` is every photo without a place. */
export function arrange(photos: SitePhoto[], places: readonly Slot[]) {
  return {
    photo: (place: number) => ({ of: photos[(places[place]?.number ?? 0) - 1] as SitePhoto | undefined, alt: places[place]?.caption ?? "" }),
    rest: photos.map((of, i) => ({ of, alt: `Photo ${i + 1}` })).filter((_, i) => !places.some((place) => place.number === i + 1)),
  };
}
