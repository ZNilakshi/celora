import type { ReactNode } from "react";
import { GuestPhotos, type GuestPhoto } from "@/components/invitation/guest-photos";
import type { Labels } from "@/lib/labels";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="mx-auto grid max-w-md grid-cols-1 justify-items-center gap-3 border-t border-black/15 px-6 py-12 text-center first:border-0"><h2 className="text-3xl">{title}</h2>{children}</section>;
}

/** Parts of the private link that belong to one guest. */
export function GuestExtras({ labels, table, other, photos }: {
  labels: Labels;
  table?: string;
  other: { href: string; type: "wedding" | "homecoming"; when: string }[];
  photos?: { token: string; eventId: string; files: GuestPhoto[] };
}) {
  if (!table && !other.length && !photos) return null;
  return (
    <div className="bg-white pb-16 text-[#1c2b26]">
      {table && <Section title={labels.yourTable}><p className="rounded-(--inv-radius) bg-(--inv-button) px-8 py-4 font-display text-3xl wrap-break-word text-(--inv-button-ink)">{table}</p></Section>}
      {other.map((event) => (
        <Section key={event.href} title={labels.alsoInvited}>
          <p className="text-xl">{labels[event.type]}, {event.when}</p>
          {/* A full load, so the next envelope opens from the start. */}
          <a href={event.href} className="inline-flex min-h-12 items-center rounded-(--inv-radius) bg-(--inv-button) px-6 font-semibold text-(--inv-button-ink)">{labels.openIt}</a>
        </Section>
      ))}
      {photos && <Section title={labels.photos}><GuestPhotos {...photos} labels={labels} /></Section>}
    </div>
  );
}
