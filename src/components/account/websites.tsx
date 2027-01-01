import type { ReactNode } from "react";
import { EditLinkButton } from "@/components/account/edit-link";
import { DeleteEventButton, ShareLink } from "@/components/account/event-actions";
import { Flower } from "@/components/account/flower";
import { sharesDesign, waitsForDesign } from "@/components/account/package-parts";
import { SLIDE } from "@/components/account/slide";
import { Swipe } from "@/components/account/swipe";
import { DesignProgress } from "@/components/design/design-progress";
import { DesignRequestButton, type Contact } from "@/components/site/design-request";
import { ButtonLink } from "@/components/ui/button";
import { addressIdeas } from "@/lib/address";
import type { BriefPart, DesignView } from "@/lib/design";
import { coupleNames, eventLabel, startsAt } from "@/lib/draft";
import { formatDate } from "@/lib/invitation";
import { EVENT_STATUS_LABELS } from "@/lib/status";
import type { EventView, PackageView } from "@/server/services/events";

/** The design our team makes: its progress, last message and preview, or the button that starts it. */
export function DesignPart({ title, about, planId, eventId, parts, design, contact }: { parts?: BriefPart[]; title: string; about: string; planId: string; eventId: string; design?: DesignView; contact: Contact }) {
  return (
    <section aria-label={title} className="grid grid-cols-1 content-start gap-3 rounded-3xl bg-white p-5 md:p-7">
      <h3 className="text-2xl">{title}</h3>
      {design ? <DesignProgress design={design} withLink /> : <>
        <p>{about}</p>
        <div><DesignRequestButton key={planId} planId={planId} contact={contact} eventId={eventId} parts={parts} /></div>
      </>}
    </section>
  );
}

const Page = ({ event, className }: { event: EventView; className: string }) => <iframe src={`/my-invitation/${event.id}`} title="" aria-hidden="true" tabIndex={-1} loading="lazy" className={`pointer-events-none origin-top-left border-0 ${className}`} />;
const body = "rounded-[2.1rem] bg-[#2b261b] p-1.5 shadow-[0_2rem_3rem_-1.5rem_rgb(70_55_10/0.6)]";
/** Its page on a phone, 360 pixels wide at half the size. */
const Phone = ({ event, className = "", tall = "h-95" }: { event: EventView; className?: string; tall?: string }) => <div className={`w-fit ${body} ${className}`}><div className={`w-45 overflow-hidden rounded-[1.75rem] bg-white ${tall}`}><Page event={event} className="h-[47.5rem] w-[22.5rem] scale-50" /></div></div>;

/** What stands under a phone: its state, and what they can do with it. */
function Under({ pack, event, withDate }: { pack: PackageView; event: EventView; withDate?: boolean }) {
  const type = eventLabel(event.draft);
  const name = `${coupleNames(event.draft)}, ${type.toLowerCase()}`;
  const waits = waitsForDesign(pack, event) ? "Gets your new design when you approve it." : sharesDesign(pack, event);
  return (
    <div className="grid w-full max-w-80 min-w-0 grid-cols-1 justify-items-center gap-2 text-center">
      <div><h3 className="text-2xl">{type}</h3>{withDate && <p>{formatDate(startsAt(event.draft), "en", { day: "numeric", month: "long", year: "numeric" })}</p>}</div>
      <p className="flex items-center justify-center gap-2">
        <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${event.status === "published" ? "bg-[#1a9c50]" : event.status === "rejected" ? "bg-danger" : "bg-[#e2a11f]"}`} />{EVENT_STATUS_LABELS[event.status]}
      </p>
      {waits && <p className="text-ink-soft">{waits}</p>}
      <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
        <ButtonLink href={`/app/studio/${event.id}`} variant={event.slug ? "secondary" : "primary"} aria-label={`Edit ${name}`}>Edit</ButtonLink>
        {event.canEditLink && <EditLinkButton eventId={event.id} address={event.address} idea={addressIdeas(event.draft)[0]} name={name} />}
        {event.status === "draft" && <DeleteEventButton eventId={event.id} name={name} icon />}
      </div>
      {event.slug && <ShareLink slug={event.slug} eventId={event.id} name={name} />}
    </div>
  );
}

/** Their websites as they look now: one on a computer and a phone, two on a phone each. `children` is the space for a second one. */
export function Websites({ pack, children }: { pack: PackageView; children?: ReactNode }) {
  const events = pack.planCoversBoth ? pack.events : [pack.main];
  if (events.length < 2 && !children) {
    const event = pack.main;
    return (
      <section aria-label="Your websites" className="grid content-start justify-items-center gap-7">
        <div className="relative isolate h-100 w-full max-w-88 lg:h-116 lg:max-w-none">
          <Flower kind="white" className="absolute bottom-0 -left-6 -z-10 h-84 -scale-x-100 lg:-bottom-2 lg:left-6 lg:z-10 lg:h-64" />
          <Flower kind="pale" className="absolute -right-4 bottom-2 -z-10 h-80 lg:hidden" />
          {/* The computer shows only where there is room for it. */}
          <div className="absolute top-2 left-0 hidden w-[27.3rem] rounded-2xl bg-[#2b261b] p-2 shadow-[0_2rem_3rem_-1.5rem_rgb(70_55_10/0.55)] lg:block"><div className="h-[16.5rem] overflow-hidden rounded-lg bg-white"><Page event={event} className="h-[50rem] w-[80rem] scale-[0.33]" /></div></div>
          <Phone event={event} tall="h-95 lg:h-82" className="absolute top-0 left-1/2 -translate-x-1/2 lg:top-28 lg:right-0 lg:left-auto lg:translate-x-0" />
        </div>
        <Under pack={pack} event={event} />
      </section>
    );
  }
  const names = [...events.map((event) => eventLabel(event.draft)), ...(children ? [events[0].draft.eventType === "wedding" ? "Homecoming" : "Wedding"] : [])];
  return (
    <section aria-label="Your websites" className="relative isolate min-w-0">
      <Flower kind="white" className="absolute top-32 -left-16 -z-10 h-80 -scale-x-100 sm:-top-24 sm:left-[calc(50%-8rem)] sm:h-124 sm:scale-x-100" />
      <Flower kind="pale" className="absolute top-32 -right-10 -z-10 h-80 sm:hidden" />
      <Swipe names={names}>
        {events.map((event) => <li key={event.id} className={`${SLIDE} grid grid-cols-1 content-start justify-items-center gap-5`}><Phone event={event} /><Under pack={pack} event={event} withDate /></li>)}
        {children}
      </Swipe>
    </section>
  );
}
