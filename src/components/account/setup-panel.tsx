import type { ReactNode } from "react";
import { EditLinkButton } from "@/components/account/edit-link";
import { DeleteEventButton, ShareLink } from "@/components/account/event-actions";
import { sharesDesign, TONES, waitsForDesign } from "@/components/account/package-parts";
import { DesignProgress } from "@/components/design/design-progress";
import { DesignRequestButton, type Contact } from "@/components/site/design-request";
import { ButtonLink } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/page";
import { addressIdeas } from "@/lib/address";
import type { BriefPart, DesignView } from "@/lib/design";
import { coupleNames, eventLabel, startsAt } from "@/lib/draft";
import { formatDate, formatTime } from "@/lib/invitation";
import { EVENT_STATUS_LABELS } from "@/lib/status";
import type { EventView, PackageView } from "@/server/services/events";

/** The design our team makes: its progress, last message and preview, or the button that starts it. */
export function DesignPart({ title, about, planId, eventId, parts, design, contact }: { parts?: BriefPart[]; title: string; about: string; planId: string; eventId: string; design?: DesignView; contact: Contact }) {
  return (
    <section aria-label={title} className="grid grid-cols-1 content-start gap-3">
      <h4 className="font-display text-xl">{title}</h4>
      {design ? <DesignProgress design={design} withLink /> : <>
        <p>{about}</p>
        <div><DesignRequestButton key={planId} planId={planId} contact={contact} eventId={eventId} parts={parts} /></div>
      </>}
    </section>
  );
}

/** Everything about one invitation in one box: details, link and, when it has its own, the design. */
export function SetupPanel({ pack, event, number, children }: { pack: PackageView; event: EventView; /** Left out when there is only one. */ number?: number; children?: ReactNode }) {
  const type = eventLabel(event.draft);
  const name = `${coupleNames(event.draft)}, ${type.toLowerCase()}`;
  const design = waitsForDesign(pack, event)
    ? `Gets your new design when you approve it.${event.status === "published" ? ` Guests see ${event.templateName} until then.` : ""}`
    : sharesDesign(pack, event) ?? (event.usesOwnDesign ? "Your own design" : `${event.templateName} design`);
  return (
    <li className="grid min-w-0 grid-cols-1 content-start gap-4 border border-line bg-white p-5">
      <div className="flex flex-wrap items-center gap-3">
        {number && <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-violet font-semibold text-ivory">{number}</span>}
        <h3 className="text-2xl">{type}</h3>
        <StatusBadge tone={TONES[event.status]}>{EVENT_STATUS_LABELS[event.status]}</StatusBadge>
      </div>
      <div>
        <p>{formatDate(startsAt(event.draft), "en", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, {formatTime(event.draft.time)}</p>
        <p className="wrap-break-word">{[event.draft.venueName, event.draft.venueAddress].filter(Boolean).join(", ") || "No venue yet"}</p>
        <p className="text-ink-soft">{design}</p>
        {event.hasUnpublishedChanges && <p className="mt-1 font-medium">You have changes your guests cannot see yet.</p>}
      </div>
      {event.slug && <ShareLink slug={event.slug} eventId={event.id} name={name} />}
      <div className="flex flex-wrap gap-2">
        <ButtonLink href={`/app/studio/${event.id}`} variant="secondary" aria-label={`Edit ${name}`}>Edit {type.toLowerCase()}</ButtonLink>
        {event.canEditLink && <EditLinkButton eventId={event.id} address={event.address} idea={addressIdeas(event.draft)[0]} name={name} />}
        {event.status === "draft" && <DeleteEventButton eventId={event.id} name={name} />}
      </div>
      {children && <div className="border-t border-line pt-4">{children}</div>}
    </li>
  );
}
