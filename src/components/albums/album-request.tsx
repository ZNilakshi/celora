"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { ALBUM_PACKAGES, formatLkr } from "@/config/plans";
import { ALBUM_SAMPLES, type AlbumSlug } from "@/lib/albums";
import { callApi } from "@/lib/api-client";

/** Asks for a photo website. New customers make their account in the same form, so the request is on their dashboard. */
export function AlbumRequestForm({ start, profile }: { start: AlbumSlug; profile?: { name: string; email: string; phone: string } }) {
  const [kind, setKind] = useState<AlbumSlug>(start);
  const [joined, setJoined] = useState(false);
  const { busy, error, run } = useAction();
  const [opening, startOpening] = useTransition();
  const router = useRouter();
  const priced = ALBUM_SAMPLES.find((sample) => sample.slug === kind)?.priced;
  const waiting = busy || opening;
  return (
    <form noValidate className="mt-6" onSubmit={(event) => {
      event.preventDefault();
      const { name, email, password, ...request } = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
      run(async () => {
        if (!request.theme.trim()) throw new Error("Tell us a little about your theme");
        if (!profile && !joined) {
          await callApi("/api/auth/sign-up", "POST", { name, email, password, phone: request.phone });
          setJoined(true); // a second try after an error must not sign up again
        }
        const { id } = await callApi<{ id: string }>("/api/albums", "POST", request);
        startOpening(() => router.push(`/app/albums/${id}`));
      });
    }}>
      <Card className="grid grid-cols-1 gap-5">
        <h2 className="text-2xl">Your website</h2>
        <SelectField label="What is it for?" name="kind" value={kind} onChange={(event) => setKind(event.target.value as AlbumSlug)} options={ALBUM_SAMPLES.map((sample) => [sample.slug, sample.name] as const)} />
        <SelectField label="How many photos?" name="packageId" options={ALBUM_PACKAGES.map((album) => [album.id, priced ? `${album.photos} photos, ${formatLkr(album.price)}` : `${album.photos} photos`] as const)} />
        {!priced && <p>We tell you the price when we contact you.</p>}
        <TextArea label="Your theme" name="theme" rows={4} maxLength={2000} hint="Colours, places, a style, or anything you like" />
        <h2 className="mt-2 border-t border-line pt-5 text-2xl">{profile ? "Your details" : "Your account"}</h2>
        {profile ? <p className="wrap-anywhere">{profile.name}, {profile.email}</p> : !joined && (
          <>
            <p>With an account you can follow your website, add photos and write to us.</p>
            <Link href={`/sign-in?next=${encodeURIComponent(`/albums/request?kind=${kind}`)}`} className="flex min-h-11 items-center font-semibold text-violet underline decoration-indigo underline-offset-4">I already have an account</Link>
            <TextField label="Your name" name="name" maxLength={80} autoComplete="name" />
          </>
        )}
        <TextField label="Phone number" name="phone" type="tel" maxLength={40} autoComplete="tel" hint="We call or message you about this website" defaultValue={profile && `+${profile.phone}`} />
        {!profile && !joined && (
          <>
            <TextField label="Email" name="email" type="email" autoComplete="email" />
            <TextField label="Password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters" />
          </>
        )}
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={waiting}>{waiting ? "Sending…" : "Send request"}</Button>
        <p className="text-ink-soft">You do not pay now. We contact you first.</p>
      </Card>
    </form>
  );
}
