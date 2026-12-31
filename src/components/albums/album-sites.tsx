import type { ComponentType } from "react";
import type { SceneName } from "@/components/albums/scenes";
import type { AlbumSlug } from "@/lib/albums";
import type { PhotoSiteProps, SitePhoto } from "@/lib/photo-site";
import Wedding from "@templates/photo-samples/wedding/Site";
import PreShoot from "@templates/photo-samples/wedding-pre-shoot/Site";
import Newborn from "@templates/photo-samples/newborn/Site";
import Pregnancy from "@templates/photo-samples/pregnancy/Site";

/** Our examples. The command `npm run new-photo-website` copies one of their folders for a customer. */
export const ALBUM_SITES: Record<AlbumSlug, ComponentType<PhotoSiteProps>> = { wedding: Wedding, "wedding-pre-shoot": PreShoot, newborn: Newborn, pregnancy: Pregnancy };

const DRAWINGS: Record<AlbumSlug, SceneName[]> = {
  "wedding": ["arch", "lamp", "rings", "bouquet", "dance", "cake"],
  "wedding-pre-shoot": ["tea", "bridge", "rain", "beach", "arch", "rings", "cake"],
  "newborn": ["basket", "moon", "booties", "teddy", "parents"],
  "pregnancy": ["sunset", "shoes", "garden", "together", "window"],
};
export const samplePhotos = (slug: AlbumSlug): SitePhoto[] => DRAWINGS[slug].map((scene) => ({ scene }));

/** While a website is being made, drawings fill the places that have no photo yet. */
export const withDrawings = (slug: AlbumSlug, photos: SitePhoto[]) => [...photos, ...samplePhotos(slug).slice(photos.length)];
