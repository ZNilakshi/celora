import type { ComponentType } from "react";
import { SAMPLE_PHOTOS } from "@/components/albums/sample-photos";
import type { AlbumSlug } from "@/lib/albums";
import type { PhotoSiteProps, SitePhoto } from "@/lib/photo-site";
import Wedding from "@templates/photo-samples/wedding/Site";
import PreShoot from "@templates/photo-samples/wedding-pre-shoot/Site";
import Newborn from "@templates/photo-samples/newborn/Site";
import Pregnancy from "@templates/photo-samples/pregnancy/Site";

/** Our examples. The command `npm run new-photo-website` copies one of their folders for a customer. */
export const ALBUM_SITES: Record<AlbumSlug, ComponentType<PhotoSiteProps>> = { wedding: Wedding, "wedding-pre-shoot": PreShoot, newborn: Newborn, pregnancy: Pregnancy };

export const samplePhotos = (slug: AlbumSlug): SitePhoto[] => SAMPLE_PHOTOS[slug].map(({ src }) => ({ src, small: src }));

/** While a website is being made, sample photos fill the places that have no photo yet. Only the team sees them. */
export const withSamples = (slug: AlbumSlug, photos: SitePhoto[]) => [...photos, ...samplePhotos(slug).slice(photos.length)];
