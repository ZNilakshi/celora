"use client";

import { useState } from "react";
import { PreviewWindow } from "@/components/site/phone-preview";
import { Button, ButtonLink } from "@/components/ui/button";
import type { AlbumSample } from "@/lib/albums";

/** Opens the example website itself, to scroll and tap. */
export function AlbumPreview({ sample: { slug, name, description } }: { sample: AlbumSample }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Try the website</Button>
      {open && (
        <PreviewWindow
          open onClose={() => setOpen(false)} start="computer" title={name} description={description} src={`/album-preview/${slug}`}
          note="This is an example. The photos are samples, and your own photos go in their place. We make the colours and layout in your theme."
          actions={<ButtonLink href={`/albums/request?kind=${slug}`}>Ask for a website like this</ButtonLink>}
        />
      )}
    </>
  );
}
