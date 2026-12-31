import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALBUM_SITES, samplePhotos } from "@/components/albums/album-sites";
import { ALBUM_SLUGS, albumTitle, type AlbumSlug } from "@/lib/albums";

export const generateStaticParams = () => ALBUM_SLUGS.map((slug) => ({ slug }));
// Opened inside a phone frame, never through a link, so there is no navigation to speed up.
export const instant = false;

const known = (slug: string): slug is AlbumSlug => (ALBUM_SLUGS as readonly string[]).includes(slug);

export async function generateMetadata({ params }: PageProps<"/album-preview/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: known(slug) ? `${albumTitle(slug)} website example` : "Not found", robots: { index: false } };
}

export default async function AlbumPreviewPage({ params }: PageProps<"/album-preview/[slug]">) {
  const { slug } = await params;
  if (!known(slug)) notFound();
  const Site = ALBUM_SITES[slug];
  return <Site photos={samplePhotos(slug)} sample />;
}
