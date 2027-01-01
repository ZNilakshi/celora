import type { ReactNode } from "react";
import { EditLinkButton } from "@/components/account/edit-link";
import { DeleteEventButton, ShareLink } from "@/components/account/event-actions";
import { Flower } from "@/components/account/flower";
import { sharesDesign } from "@/components/account/package-parts";
import { SLIDE } from "@/components/account/slide";
import { Swipe } from "@/components/account/swipe";
import { DesignSteps } from "@/components/design/design-progress";
import { OpenPreview } from "@/components/design/open-preview";
import { DesignRequestButton, type Contact } from "@/components/site/design-request";
import { ButtonLink } from "@/components/ui/button";
import { addressIdeas } from "@/lib/address";
import { STAGE_NEWS, type BriefPart, type DesignView } from "@/lib/design";
import { coupleNames, eventLabel, startsAt } from "@/lib/draft";
import { formatDate } from "@/lib/invitation";
import { EVENT_STATUS_LABELS } from "@/lib/status";
import type { EventView, PackageView } from "@/server/services/events";

/** Our team makes the design of this plan: how far it is, and who to call. Left out for plans with a ready-made design. */
export type TeamWork = { designs: DesignView[]; contact: Contact; /** What the idea form still asks. */ parts?: BriefPart[] };

/** What the phone shows: their page, or a picture our team sent, or nothing yet. */
type Look = { src?: string; /** Loads the page again when the design changed. */ version?: string; picture?: string };
function lookOf(event: EventView, team?: TeamWork): Look {
  const design = team?.designs.find((item) => item.eventId === event.id);
  const mine = { src: `/my-invitation/${event.id}` };
  if (!team) return mine;
  if (design?.hasPreview && !(design.stage === "approved" && event.usesOwnDesign)) return { src: `/design-preview/${event.id}?cover=1`, version: design.updates[0]?.id };
  if (event.usesOwnDesign) return mine;
  const sketch = design?.updates.find((update) => update.by === "team" && update.pictureId);
  return sketch ? { picture: `/api/designs/pictures/${sketch.pictureId}` } : {};
}

const Page = ({ look, className }: { look: Look; className: string }) => <iframe key={look.version} src={look.src} title="" aria-hidden="true" tabIndex={-1} loading="lazy" className={`pointer-events-none origin-top-left border-0 ${className}`} />;
/** A phone, 360 pixels wide at half the size. */
const Phone = ({ look, className = "", tall = "h-95" }: { look: Look; className?: string; tall?: string }) => (
  <div className={`w-fit rounded-[2.1rem] bg-[#2b261b] p-1.5 shadow-[0_2rem_3rem_-1.5rem_rgb(70_55_10/0.6)] ${className}`}>
    <div className={`relative isolate w-45 overflow-hidden rounded-[1.75rem] bg-white ${tall}`}>
      {look.src ? <Page look={look} className="h-[47.5rem] w-[22.5rem] scale-50" />
        // eslint-disable-next-line @next/next/no-img-element -- private file, must not go through the image cache
        : look.picture ? <img src={look.picture} alt="The latest picture of your design from our team" className="size-full bg-[#fdf8e3] object-contain" />
        : <div className="grid size-full content-start bg-linear-to-b from-[#fdf3cb] to-white px-5 pt-14 text-center"><p className="font-display text-2xl leading-tight">Your new design will appear here</p><Flower kind="white" className="absolute -bottom-24 left-1/2 -z-10 h-76 -translate-x-1/2" /></div>}
    </div>
  </div>
);

/** What they do with a design that our team makes: follow it, look at it, and answer. There is nothing to edit. */
function TeamActions({ pack, event, team, look, name }: { pack: PackageView; event: EventView; team: TeamWork; look: Look; name: string }) {
  const design = team.designs.find((item) => item.eventId === event.id);
  const shared = sharesDesign(pack, event);
  return (
    <>
      {design && <DesignSteps stage={design.stage} />}
      <p>{design ? STAGE_NEWS[design.stage] : "Our team makes this design only for you. Tell us your idea to start."}</p>
      {design?.dueDate && design.stage !== "approved" && <p>Ready by {formatDate(design.dueDate, "en", { day: "numeric", month: "long", year: "numeric" })}</p>}
      {shared ? <p className="text-ink-soft">{shared}</p> : event.status === "published" && !event.usesOwnDesign && <p className="text-ink-soft">Guests see the {event.templateName} design until you approve yours.</p>}
      <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
        {design
          ? <ButtonLink href={`/app/design/${event.id}`} variant={design.stage === "review" ? "primary" : "secondary"}>{design.stage === "review" ? "Approve or ask for changes" : "Open messages"}<span className="sr-only">: {name}</span></ButtonLink>
          : <DesignRequestButton planId={pack.main.plan.id} contact={team.contact} eventId={team.parts ? pack.main.id : event.id} parts={team.parts} />}
        {look.src && <OpenPreview src={design?.hasPreview ? `/design-preview/${event.id}` : look.src} name={name} variant="secondary" />}
      </div>
      <ButtonLink href={`/app/details/${event.id}`} variant="quiet">Names, date and venue<span className="sr-only">: {name}</span></ButtonLink>
    </>
  );
}

/** What stands under a phone: its state, and what they can do with it. */
function Under({ pack, event, withDate, team, look }: { pack: PackageView; event: EventView; withDate?: boolean; team?: TeamWork; look: Look }) {
  const type = eventLabel(event.draft);
  const name = `${coupleNames(event.draft)}, ${type.toLowerCase()}`;
  return (
    <div className="grid w-full max-w-80 min-w-0 grid-cols-1 justify-items-center gap-2 text-center">
      <div><h3 className="text-2xl">{type}</h3>{withDate && <p>{formatDate(startsAt(event.draft), "en", { day: "numeric", month: "long", year: "numeric" })}</p>}</div>
      {/* Until it is paid, the steps of the design say more than "Draft". */}
      {!(team && event.status === "draft") && <p className="flex items-center justify-center gap-2">
        <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${event.status === "published" ? "bg-[#1a9c50]" : event.status === "rejected" ? "bg-danger" : "bg-[#e2a11f]"}`} />{EVENT_STATUS_LABELS[event.status]}
      </p>}
      {team && <TeamActions pack={pack} event={event} team={team} look={look} name={name} />}
      <div className="mt-1 flex flex-wrap items-center justify-center gap-2 empty:hidden">
        {!team && <ButtonLink href={`/app/studio/${event.id}`} variant={event.slug ? "secondary" : "primary"} aria-label={`Edit ${name}`}>Edit</ButtonLink>}
        {event.canEditLink && <EditLinkButton eventId={event.id} address={event.address} idea={addressIdeas(event.draft)[0]} name={name} />}
        {event.status === "draft" && <DeleteEventButton eventId={event.id} name={name} icon />}
      </div>
      {event.slug && <ShareLink slug={event.slug} eventId={event.id} name={name} />}
    </div>
  );
}

/** Their websites as they look now: one on a computer and a phone, two on a phone each. `children` is the space for a second one. */
export function Websites({ pack, team, children }: { pack: PackageView; team?: TeamWork; children?: ReactNode }) {
  const events = pack.planCoversBoth ? pack.events : [pack.main];
  if (events.length < 2 && !children) {
    const event = pack.main;
    const look = lookOf(event, team);
    if (!look.src) return (
      <section aria-label="Your websites" className="relative isolate grid content-start justify-items-center gap-7">
        <Flower kind="pale" className="absolute top-4 left-[calc(50%+2.5rem)] -z-10 h-80" />
        <Phone look={look} />
        <Under pack={pack} event={event} team={team} look={look} />
      </section>
    );
    return (
      <section aria-label="Your websites" className="grid content-start justify-items-center gap-7">
        <div className="relative isolate h-100 w-full max-w-88 lg:h-116 lg:max-w-none">
          <Flower kind="white" className="absolute bottom-0 -left-6 -z-10 h-84 -scale-x-100 lg:-bottom-2 lg:left-6 lg:z-10 lg:h-64" />
          <Flower kind="pale" className="absolute -right-4 bottom-2 -z-10 h-80 lg:hidden" />
          {/* The computer shows only where there is room for it. */}
          <div className="absolute top-2 left-0 hidden w-[27.3rem] rounded-2xl bg-[#2b261b] p-2 shadow-[0_2rem_3rem_-1.5rem_rgb(70_55_10/0.55)] lg:block"><div className="h-[16.5rem] overflow-hidden rounded-lg bg-white"><Page look={look} className="h-[50rem] w-[80rem] scale-[0.33]" /></div></div>
          <Phone look={look} tall="h-95 lg:h-82" className="absolute top-0 left-1/2 -translate-x-1/2 lg:top-28 lg:right-0 lg:left-auto lg:translate-x-0" />
        </div>
        <Under pack={pack} event={event} team={team} look={look} />
      </section>
    );
  }
  const names = [...events.map((event) => eventLabel(event.draft)), ...(children ? [events[0].draft.eventType === "wedding" ? "Homecoming" : "Wedding"] : [])];
  return (
    <section aria-label="Your websites" className="relative isolate min-w-0">
      <Flower kind="white" className="absolute top-32 -left-16 -z-10 h-80 -scale-x-100 sm:-top-24 sm:left-[calc(50%-8rem)] sm:h-124 sm:scale-x-100" />
      <Flower kind="pale" className="absolute top-32 -right-10 -z-10 h-80 sm:hidden" />
      <Swipe names={names}>
        {events.map((event) => <li key={event.id} className={`${SLIDE} grid grid-cols-1 content-start justify-items-center gap-5`}><Phone look={lookOf(event, team)} /><Under pack={pack} event={event} withDate team={team} look={lookOf(event, team)} /></li>)}
        {children}
      </Swipe>
    </section>
  );
}
