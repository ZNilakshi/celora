import type { StaticImageData } from "next/image";
import type { AlbumSlug } from "@/lib/albums";
import couple from "./samples/couple.jpg";
import vows from "./samples/vows.jpg";
import rings from "./samples/rings.jpg";
import bouquet from "./samples/bouquet.jpg";
import dance from "./samples/dance.jpg";
import cake from "./samples/cake.jpg";
import hands from "./samples/hands.jpg";
import walk from "./samples/walk.jpg";
import embrace from "./samples/embrace.jpg";
import lake from "./samples/lake.jpg";
import sea from "./samples/sea.jpg";
import newlyweds from "./samples/newlyweds.jpg";
import figCake from "./samples/fig-cake.jpg";
import feet from "./samples/feet.jpg";
import shoes from "./samples/shoes.jpg";
import littleHand from "./samples/little-hand.jpg";
import teddy from "./samples/teddy.jpg";
import shoulder from "./samples/shoulder.jpg";
import whiteDress from "./samples/white-dress.jpg";
import flower from "./samples/flower.jpg";
import pinkDress from "./samples/pink-dress.jpg";
import nursery from "./samples/nursery.jpg";

/** Real photos for our examples, in the order of the places in each words.ts. Where they come from is in docs/PROGRESS.md. */
export const SAMPLE_PHOTOS: Record<AlbumSlug, StaticImageData[]> = {
  "wedding": [couple, vows, rings, bouquet, dance, cake],
  "wedding-pre-shoot": [hands, walk, embrace, lake, sea, newlyweds, figCake],
  "newborn": [feet, shoes, littleHand, teddy, shoulder],
  "pregnancy": [whiteDress, lake, flower, pinkDress, nursery],
};
