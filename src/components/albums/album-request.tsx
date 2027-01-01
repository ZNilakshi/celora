"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { Laptop, PhoneView } from "@/components/site/devices";
import { FormPage } from "@/components/site/form-page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextArea, TextField } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { WhatsAppUs } from "@/components/ui/whatsapp";
import { ALBUM_PACKAGES, formatLkr } from "@/config/plans";
import { ALBUM_SAMPLES, albumPage, type AlbumSlug } from "@/lib/albums";
import { callApi } from "@/lib/api-client";

const NEXT = ["We contact you about your theme and the price.", "You add your photos on your dashboard.", "We make your website and send you the link."];
const tile = "relative block cursor-pointer overflow-hidden rounded-xl border border-violet/35 bg-white transition-colors hover:border-violet has-checked:border-violet has-checked:ring-2 has-checked:ring-violet has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-indigo";

function Choice({ label, children }: { label: string; children: ReactNode }) {
  return <fieldset className="min-w-0"><legend className="mb-2 font-semibold">{label}</legend><div className="grid grid-cols-2 gap-3">{children}</div></fieldset>;
}

/** Asks for a photo website. The example beside the form follows the choice. New customers make their account in the same form, so the request is on their dashboard. */
export function AlbumRequestForm({ title, text, start, profile }: { title: string; text: string; start: AlbumSlug; profile?: { name: string; email: string; phone: string } }) {
  const [kind, setKind] = useState<AlbumSlug>(start);
  const [joined, setJoined] = useState(false);
  const { busy, error, run } = useAction();
  const [opening, startOpening] = useTransition();
  const router = useRouter();
  const { priced, tint } = ALBUM_SAMPLES.find((sample) => sample.slug === kind)!;
  const waiting = busy || opening;
  return (
    <FormPage
      title={title} text={text} tint={tint}
      art={(
        <div key={kind} aria-hidden="true" className="feature-picture relative mt-7 aspect-8/5 w-full max-w-xl md:mt-10">
          <Laptop src={albumPage(kind, 0)} sizes="(min-width: 1024px) 36vw, 75vw" className="top-0 left-[6%] w-[78%]" />
          <PhoneView src={albumPage(kind, 0, "phone")} sizes="(min-width: 1024px) 10vw, 22vw" className="right-[1%] bottom-0 w-[21%]" />
        </div>
      )}
      after={(
        <section className="max-w-xl border-t border-violet-deep/30 pt-6">
          <h2 className="text-2xl md:text-3xl">What happens next</h2>
          <ol className="mt-4 grid gap-3">{NEXT.map((text, i) => <li key={text} className="flex items-baseline gap-4"><span aria-hidden="true" className="w-5 shrink-0 font-display text-3xl leading-none">{i + 1}</span>{text}</li>)}</ol>
        </section>
      )}
    >
      <form noValidate onSubmit={(event) => {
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
        <Card className="grid grid-cols-1 gap-6">
          <h2 className="text-3xl">Your website</h2>
          <Choice label="What is it for?">
            {ALBUM_SAMPLES.map((sample) => (
              <label key={sample.slug} className={tile}>
                <input type="radio" name="kind" value={sample.slug} checked={sample.slug === kind} onChange={() => setKind(sample.slug)} className="peer sr-only" />
                <Image src={albumPage(sample.slug, 0)} alt="" width={1280} height={800} sizes="(min-width: 1024px) 17rem, 45vw" className="aspect-8/5 w-full rounded-none! object-cover" />
                <span className="flex min-h-13 items-center px-3 py-2 leading-tight font-semibold peer-checked:bg-violet peer-checked:text-ivory">{sample.name}</span>
              </label>
            ))}
          </Choice>
          <div className="grid gap-2">
            <Choice label="How many photos?">
              {ALBUM_PACKAGES.map((album, i) => (
                <label key={album.id} className={`${tile} p-4 has-checked:bg-violet has-checked:text-ivory`}>
                  <input type="radio" name="packageId" value={album.id} defaultChecked={i === 0} className="sr-only" />
                  <span className="block font-display text-4xl leading-none">{album.photos}</span>{" "}<span>photos</span>{" "}
                  {priced && <span className="mt-1 block font-semibold whitespace-nowrap">{formatLkr(album.price)}</span>}
                </label>
              ))}
            </Choice>
            {!priced && <p>We tell you the price when we contact you.</p>}
          </div>
          <TextArea label="Your theme" name="theme" rows={4} maxLength={2000} hint="Colours, places, a style, or anything you like" />
          <h2 className="mt-2 border-t border-line pt-6 text-3xl">{profile ? "Your details" : "Your account"}</h2>
          {profile ? <p className="wrap-anywhere">{profile.name}, {profile.email}</p> : !joined && (
            <>
              <p>With an account you can follow your website, add photos and write to us.</p>
              <Link href={`/sign-in?next=${encodeURIComponent(`/albums/request?kind=${kind}`)}`} className="flex min-h-11 items-center font-semibold text-violet underline decoration-indigo underline-offset-4">I already have an account</Link>
            </>
          )}
          <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
          {!profile && !joined && <TextField label="Your name" name="name" maxLength={80} autoComplete="name" />}
          <TextField label="Phone number" name="phone" type="tel" maxLength={40} autoComplete="tel" hint="We call or message you about this website" defaultValue={profile && `+${profile.phone}`} />
          {!profile && !joined && (
            <>
              <TextField label="Email" name="email" type="email" autoComplete="email" />
              <TextField label="Password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters" />
            </>
          )}
          </div>
          <ErrorText>{error}</ErrorText>
          <Button type="submit" disabled={waiting} className="md:min-h-14 md:text-lg">{waiting ? "Sending…" : "Send request"}</Button>
          <p className="text-center text-ink-soft">You do not pay now. We contact you first.</p>
          <WhatsAppUs message="Hello Celora, I would like a photo website.">Or ask us on WhatsApp</WhatsAppUs>
        </Card>
      </form>
    </FormPage>
  );
}
