import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { withDrawings } from "@/components/albums/album-sites";
import { photoSites } from "@/generated/photo-sites";
import { orNotFound } from "@/server/page-data";
import { previewAlbum } from "@/server/services/albums";
import { pageAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Photo website preview", robots: { index: false } };
// Opened in its own tab, so there is no navigation to speed up.
export const instant = false;

/** For the team, while the website is being made. */
export default async function PhotoPreviewPage({ params }: PageProps<"/photo-preview/[id]">) {
  const album = await orNotFound(previewAlbum(await pageAdmin(), (await params).id));
  const Site = photoSites[album.code];
  if (!Site) notFound();
  return <Site photos={withDrawings(album.kind, album.photos)} />;
}
