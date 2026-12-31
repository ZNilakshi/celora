import type { Metadata } from "next";
import { Suspense } from "react";
import { AlbumRequestForm } from "@/components/albums/album-request";
import { ButtonLink } from "@/components/ui/button";
import { ALBUM_SAMPLES } from "@/lib/albums";
import { currentUser } from "@/server/session";

export const metadata: Metadata = { title: "Ask for a photo website" };

async function Request({ searchParams }: Pick<PageProps<"/albums/request">, "searchParams">) {
  const [{ kind }, user] = await Promise.all([searchParams, currentUser()]);
  if (user?.role === "admin") return <div className="mt-6 grid justify-items-start gap-4"><p>You are signed in as an admin. Requests from customers are on your dashboard.</p><ButtonLink href="/admin/albums">See the requests</ButtonLink></div>;
  return <AlbumRequestForm start={ALBUM_SAMPLES.find((sample) => sample.slug === kind)?.slug ?? "wedding"} profile={user ? { name: user.name, email: user.email, phone: user.phone } : undefined} />;
}

export default function AlbumRequestPage({ searchParams }: PageProps<"/albums/request">) {
  return (
    <div className="page-width py-10 md:py-16">
      <div className="max-w-lg">
        <h1 className="text-4xl md:text-5xl">Ask for a photo website</h1>
        <p className="mt-3">We make it in your own theme, with your photos.</p>
        <Suspense fallback={<p className="mt-6">Loading…</p>}><Request searchParams={searchParams} /></Suspense>
      </div>
    </div>
  );
}
