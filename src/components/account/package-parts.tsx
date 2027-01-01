import Image from "next/image";
import { EditLinkButton } from "@/components/account/edit-link";
import { DeleteEventButton, ShareLink } from "@/components/account/event-actions";
import { ButtonLink } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/page";
import { hasTwoDesigns } from "@/config/plans";
import { addressIdeas } from "@/lib/address";
import type { DesignView } from "@/lib/design";
import { coupleNames, eventLabel, startsAt, type Draft } from "@/lib/draft";
import { formatDate, formatTime } from "@/lib/invitation";
import { EVENT_STATUS_LABELS, type EventStatus } from "@/lib/status";
import type { EventView, PackageView } from "@/server/services/events";

export const TONES: Record<EventStatus, "good" | "wait" | "bad" | "plain"> = { draft: "plain", payment_submitted: "wait", rejected: "bad", paid: "good", published: "good" };

/** "wedding", or "wedding and homecoming". */
export const packageTypes = (pack: PackageView) => pack.events.map((event) => eventLabel(event.draft).toLowerCase()).join(" and ");

/** Said beside an invitation that the plan does not cover. Nothing is deleted when a plan changes. */
export const notCovered = (pack: PackageView, event: EventView) =>
  event.id === pack.second?.id && !pack.planCoversBoth ? `The ${pack.main.plan.name} plan covers only the ${eventLabel(pack.main.draft).toLowerCase()}. Change to a plan with 2 invitations to publish both.` : undefined;

/** The plan pays for a new design, and this invitation does not have it yet. */
export const waitsForDesign = (pack: PackageView, event: EventView) => Boolean(pack.main.plan.customDesign) && !event.usesOwnDesign;

/** On a plan with 2 designs, the second invitation may still have the first one's design. */
export const sharesDesign = (pack: PackageView, event: EventView) =>
  hasTwoDesigns(pack.main.plan.id) && event.id === pack.second?.id && event.usesOwnDesign && event.draft.templateId === pack.main.draft.templateId
    ? `Uses your ${eventLabel(pack.main.draft).toLowerCase()} design until you approve its own.` : undefined;

/** Drafts the customer already made that can fill the empty space. */
export const joinableOptions = (drafts: { id: string; draft: Draft }[]) =>
  drafts.map(({ id, draft }) => ({ id, label: `${coupleNames(draft)}, ${eventLabel(draft).toLowerCase()}, ${formatDate(draft.date, "en", { day: "numeric", month: "long", year: "numeric" })}` }));

/** The one publish button's words, or null when there is nothing to publish. */
export function publishLabel(pack: PackageView) {
  if (!pack.isPaid) return null;
  if (pack.toPublish.length > 1) return "Publish both invitations";
  if (pack.toPublish.length === 1) {
    const event = pack.events.find((e) => e.id === pack.toPublish[0]);
    return pack.events.length > 1 && event ? `Publish the ${eventLabel(event.draft).toLowerCase()}` : "Publish now";
  }
  if (pack.toUpdate.length) return pack.toUpdate.length > 1 ? "Update both live invitations" : "Update the live invitation";
  return null;
}

/** One invitation inside a package: its details, edit button and share link. Payment is shown once, above. */
export function InvitationRow({ event, note, sharesDesign, waitsForDesign = false }: { event: EventView; note?: string; sharesDesign?: string; waitsForDesign?: boolean }) {
  const type = eventLabel(event.draft);
  const name = `${coupleNames(event.draft)}, ${type.toLowerCase()}`;
  return (
    <li className="grid gap-4 py-5 sm:grid-cols-[6rem_1fr]">
      {waitsForDesign
        ? <div aria-hidden="true" className="hidden aspect-[2/3] w-full place-content-center border-2 border-dashed border-violet/40 bg-white p-2 text-center text-sm sm:grid">New design</div>
        : <Image src={event.thumbnail} alt="" width={720} height={1520} sizes="6rem" className="hidden aspect-2/3 w-full object-cover object-top sm:block" />}
      <div className="grid min-w-0 content-start gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3"><h3 className="text-2xl">{type}</h3><StatusBadge tone={TONES[event.status]}>{EVENT_STATUS_LABELS[event.status]}</StatusBadge></div>
          <p className="mt-1">{formatDate(startsAt(event.draft), "en", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, {formatTime(event.draft.time)}</p>
          <p className="wrap-break-word">{[event.draft.venueName, event.draft.venueAddress].filter(Boolean).join(", ") || "No venue yet"}</p>
          <p className="text-ink-soft">{waitsForDesign ? `Gets your new design when you approve it.${event.status === "published" ? ` Guests see ${event.templateName} until then.` : ""}` : sharesDesign ? sharesDesign : event.usesOwnDesign ? "Your own design" : `${event.templateName} design`}</p>
          {note && <p className="mt-1 font-medium">{note}</p>}
          {event.hasUnpublishedChanges && <p className="mt-1 font-medium">You have changes your guests cannot see yet.</p>}
        </div>
        {event.slug && <ShareLink slug={event.slug} eventId={event.id} name={name} />}
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`/app/studio/${event.id}`} variant="secondary" aria-label={`Edit ${name}`}>Edit {type.toLowerCase()}</ButtonLink>
          {event.canEditLink && <EditLinkButton eventId={event.id} address={event.address} idea={addressIdeas(event.draft)[0]} name={name} />}
          {event.status === "draft" && <DeleteEventButton eventId={event.id} name={name} />}
        </div>
      </div>
    </li>
  );
}

/** Everything the customer made that the chosen plan does not pay for. Nothing is deleted when a plan changes. */
export function SavedBefore({ pack, designs }: { pack: PackageView; /** Projects that the plan does not include. */ designs: DesignView[] }) {
  const { plan } = pack.main;
  const covered = pack.planCoversBoth ? pack.events : [pack.main];
  const ready = plan.customDesign ? covered.filter((event) => event.readyDesign) : [];
  const second = pack.planCoversBoth ? null : pack.second;
  if (!ready.length && !second && !designs.length) return null;
  return (
    <details className="group mt-5 bg-line/35 px-5 py-2">
      <summary className="flex min-h-12 list-none items-center justify-between gap-4 font-display text-xl [&::-webkit-details-marker]:hidden">Saved from before<span aria-hidden="true" className="text-2xl text-indigo group-open:rotate-45">+</span></summary>
      <div className="grid grid-cols-1 gap-3 pb-3">
      <p>Not part of the {plan.name} plan, so you are not paying for this. We keep it for you.</p>
      {ready.length > 0 && (
        <>
          <ul className="flex flex-wrap gap-x-8 gap-y-4">
            {ready.map((event) => event.readyDesign && (
              <li key={event.id} className="flex items-center gap-3">
                <Image src={event.readyDesign.thumbnail} alt="" width={720} height={1520} sizes="3rem" className="aspect-2/3 w-12 object-cover object-top" />
                <span><strong className="block">{event.readyDesign.name}</strong>{eventLabel(event.draft)}, ready-made design</span>
              </li>
            ))}
          </ul>
          {pack.main.planId !== plan.id && <p className="text-ink-soft">To use it again, tap Change plan and choose a plan with a ready-made design.</p>}
        </>
      )}
      {second && <ul><InvitationRow event={second} note={notCovered(pack, second)} /></ul>}
      {designs.map((ownDesign) => <div key={ownDesign.eventId} className="grid justify-items-start gap-3"><p><strong>Your own {eventLabel((pack.events.find((event) => event.id === ownDesign.eventId) ?? pack.main).draft).toLowerCase()} design.</strong> {plan.customDesign ? "This plan has one design for both invitations." : "It needs a customized plan before you can publish it."}</p><ButtonLink href={`/app/design/${ownDesign.eventId}`} variant="secondary">Open messages</ButtonLink></div>)}
      </div>
    </details>
  );
}
