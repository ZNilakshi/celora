/* eslint-disable @next/next/no-img-element -- the photos are already small, and private until the website is live */
import { PhotoButton } from "@/components/albums/photo-button";
import { SCENES } from "@/components/albums/scenes";
import type { SitePhoto } from "@/lib/photo-site";

type Props = { of?: SitePhoto; alt: string };

/** The large first picture. It fills the box around it. */
export function Cover({ of, alt }: Props) {
  if (!of) return null;
  if ("src" in of) return <img src={of.src} alt={alt} fetchPriority="high" className="size-full object-cover" />;
  const Drawing = SCENES[of.scene];
  return <Drawing />;
}

/** A picture in a photo website. Tap to see it large. A place without a photo stays out of the page. */
export function Photo({ of, alt, className = "" }: Props & { className?: string }) {
  if (!of) return null;
  if ("src" in of) return <PhotoButton alt={alt} className={`relative min-h-40 ${className}`} large={<img src={of.src} alt={alt} className="max-h-[80dvh] w-full object-contain md:w-auto" />}><img src={of.small} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" /></PhotoButton>;
  const Drawing = SCENES[of.scene];
  return <PhotoButton alt={alt} className={className} large={<div className="aspect-[5/6] md:w-[30rem]"><Drawing /></div>}><Drawing /></PhotoButton>;
}

/** Every photo that has no place of its own above. */
export function MorePhotos({ photos, title = "More photos", className = "" }: { photos: (Props & { of: SitePhoto })[]; title?: string; className?: string }) {
  if (photos.length === 0) return null;
  return (
    <section className={`px-3 py-14 ${className}`}>
      <div className="mx-auto max-w-5xl">
        <h2 className="px-3 text-4xl">{title}</h2>
        <div className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">{photos.map((photo) => <Photo key={photo.alt} {...photo} className="aspect-square" />)}</div>
      </div>
    </section>
  );
}

/** Only in our examples: every photo website will have a space that the customer looks after. */
export function OwnPhotos({ className, tile }: { className: string; tile: string }) {
  return (
    <section className={`px-6 py-14 text-center ${className}`}>
      <h2 className="text-3xl">Add your own photos</h2>
      <p className="mx-auto mt-3 max-w-[34ch]">There is extra space here for more photos, which you look after yourself.</p>
      <div aria-hidden="true" className="mx-auto mt-6 grid max-w-md grid-cols-4 gap-2">{[0, 1, 2, 3].map((i) => <span key={i} className={`grid aspect-square place-items-center border-2 border-dashed text-2xl ${tile}`}>+</span>)}</div>
    </section>
  );
}
