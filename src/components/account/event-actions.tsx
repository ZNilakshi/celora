"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorText, useAction } from "@/components/ui/submit";
import { inviteUrl } from "@/lib/address";
import { callApi } from "@/lib/api-client";

/** Publishes everything the payment covers with one tap. */
export function PublishButton({ eventId, label }: { eventId: string; label: string }) {
  const router = useRouter();
  const { busy: sending, error, run } = useAction();
  const [refreshing, refresh] = useTransition();
  const busy = sending || refreshing; // until the page shows the new links, so nobody taps again
  const [note, setNote] = useState("");
  return (
    <div className="grid gap-2">
      <Button disabled={busy} onClick={() => run(async () => {
        const { tellGuests } = await callApi<{ tellGuests: string[] }>(`/api/events/${eventId}/publish`, "POST");
        setNote(tellGuests.length ? `Updated. The date, time or venue of your ${tellGuests.join(" and ")} changed, so please tell your guests.` : "");
        refresh(() => router.refresh());
      })}>
        {busy ? "Publishing…" : label}
      </Button>
      {note && <p role="status">{note}</p>}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

/** The general link. Guests get their own private links from the guest page. */
export function ShareLink({ slug, eventId, name }: { slug: string; eventId: string; name: string }) {
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const [origin, setOrigin] = useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is known only in the browser
  useEffect(() => setOrigin(window.location.origin), []);
  const link = inviteUrl(origin, slug);
  return (
    <div className="grid gap-3">
      <a href={link} target="_blank" rel="noopener" className="flex min-h-11 items-center font-semibold break-all text-violet underline decoration-indigo underline-offset-4">{link}</a>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href={`/app/guests?event=${eventId}`} aria-label={`Share with guests: ${name}`}>Share with guests</ButtonLink>
        <Button variant="secondary" aria-label={`Copy link: ${name}`} onClick={() => navigator.clipboard.writeText(link).then(() => setCopied("yes"), () => setCopied("no"))}>Copy link</Button>
      </div>
      <p role="status" className="text-ink-soft empty:hidden">{copied === "yes" && "Link copied"}{copied === "no" && "Press and hold the link above to copy it"}</p>
    </div>
  );
}

export function DeleteEventButton({ eventId, name }: { eventId: string; name: string }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  return (
    <>
      <Button variant="quiet" disabled={busy} aria-label={`Delete ${name}`} onClick={() => {
        if (!window.confirm(`Delete the invitation for ${name}? This cannot be undone.`)) return;
        run(async () => {
          await callApi(`/api/events/${eventId}`, "DELETE");
          router.refresh();
        });
      }}>Delete</Button>
      <ErrorText>{error}</ErrorText>
    </>
  );
}
