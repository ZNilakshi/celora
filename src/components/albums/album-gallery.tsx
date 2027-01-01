"use client";

import Image from "next/image";
import { useState } from "react";
import { SAMPLE_PHOTOS } from "@/components/albums/sample-photos";
import { PreviewWindow } from "@/components/site/phone-preview";
import { Button, ButtonLink } from "@/components/ui/button";
import { Rail, RAIL_CARD } from "@/components/ui/rail";
import { ALBUM_PACKAGES, formatLkr } from "@/config/plans";
import { ALBUM_SAMPLES, type AlbumSample, type AlbumSlug } from "@/lib/albums";

const askHref = (slug: AlbumSlug) => `/albums/request?kind=${slug}`;

export function AlbumGallery({ down = false }: { /** See Rail. */ down?: boolean }) {
  const [preview, setPreview] = useState<AlbumSample | null>(null);
  return (
    <>
      <Rail down={down} label="Photo websites" wide="sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {ALBUM_SAMPLES.map((sample) => (
            <li key={sample.slug} className={`${RAIL_CARD} flex flex-col overflow-hidden sm:w-auto sm:max-w-none border border-line bg-paper`}>
              <Image src={SAMPLE_PHOTOS[sample.slug][0]} alt="" placeholder="blur" draggable={false} sizes="(min-width: 1024px) 18rem, (min-width: 640px) 50vw, 82vw" className="aspect-[6/5] max-h-[32svh] w-full rounded-none! object-cover sm:aspect-[5/6] sm:max-h-none" />
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex-1">
                  <h3 className="text-2xl">{sample.name}</h3>
                  <p className="mt-1.5 text-ink-soft">{sample.description}</p>
                  <p className="mt-2 font-medium">{sample.priced ? `From ${formatLkr(ALBUM_PACKAGES[0].price)}` : "Ask us for the price"}</p>
                </div>
                <Button onClick={() => setPreview(sample)} aria-label={`Preview ${sample.name}`}>Preview</Button>
                <ButtonLink variant="secondary" className="px-3" href={askHref(sample.slug)}>Ask for this website<span className="sr-only">: {sample.name}</span></ButtonLink>
              </div>
            </li>
        ))}
      </Rail>
      <AlbumPreview sample={preview} onClose={() => setPreview(null)} />
    </>
  );
}

/** An example website with sample photos. */
export function AlbumPreview({ sample, onClose, start }: { sample: AlbumSample | null; onClose: () => void; start?: "phone" | "computer" }) {
  return (
    <PreviewWindow
      open={sample !== null} onClose={onClose} start={start} title={sample?.name ?? "Preview"} description={sample?.description ?? ""} src={`/album-preview/${sample?.slug}`}
      note="This is an example. The photos are samples, and your own photos go in their place. We make the colours and layout in your theme."
      actions={sample && <ButtonLink href={askHref(sample.slug)}>Ask for a website like this</ButtonLink>}
    />
  );
}
