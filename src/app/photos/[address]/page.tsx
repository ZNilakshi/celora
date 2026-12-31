import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { photoSites } from "@/generated/photo-sites";
import { connectDb } from "@/server/db";
import { publishedAlbum } from "@/server/services/albums";

// Families open this from WhatsApp, not through a link on our website, so there is no navigation to speed up.
export const instant = false;

const load = cache(async (address: string) => {
  await connection();
  await connectDb();
  return publishedAlbum(address);
});

export async function generateMetadata({ params }: PageProps<"/photos/[address]">): Promise<Metadata> {
  const words = (await load((await params).address))?.words;
  if (!words) return { title: "Website not found", robots: { index: false } };
  const { title, description } = words;
  // Family photos stay out of search engines.
  return { title: { absolute: title }, description, openGraph: { title, description, type: "website" }, robots: { index: false } };
}

/** A customer's finished photo website. */
export default async function PhotoWebsitePage({ params }: PageProps<"/photos/[address]">) {
  const album = await load((await params).address);
  const Site = album && photoSites[album.code];
  if (!Site) notFound();
  return <Site photos={album.photos} />;
}
