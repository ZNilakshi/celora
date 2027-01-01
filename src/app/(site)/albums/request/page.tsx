import type { Metadata } from "next";
import { Suspense } from "react";
import { AlbumRequestForm } from "@/components/albums/album-request";
import { FormPage } from "@/components/site/form-page";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ALBUM_SAMPLES } from "@/lib/albums";
import { currentUser } from "@/server/session";

const title = "Ask for a photo website", text = "We make it in your own theme, with your photos.";
export const metadata: Metadata = { title };

async function Request({ searchParams }: Pick<PageProps<"/albums/request">, "searchParams">) {
  const [{ kind }, user] = await Promise.all([searchParams, currentUser()]);
  if (user?.role === "admin") return <FormPage title={title} text={text}><Card className="grid justify-items-start gap-4"><p>You are signed in as an admin. Requests from customers are on your dashboard.</p><ButtonLink href="/admin/albums">See the requests</ButtonLink></Card></FormPage>;
  return <AlbumRequestForm title={title} text={text} start={ALBUM_SAMPLES.find((sample) => sample.slug === kind)?.slug ?? "wedding"} profile={user ? { name: user.name, email: user.email, phone: user.phone } : undefined} />;
}

export default function AlbumRequestPage({ searchParams }: PageProps<"/albums/request">) {
  return <Suspense fallback={<FormPage title={title} text={text}><p>Loading…</p></FormPage>}><Request searchParams={searchParams} /></Suspense>;
}
