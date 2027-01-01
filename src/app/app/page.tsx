import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Lily } from "@/components/account/lily";
import { briefOf, NextStep, projectName, projectsOf } from "@/components/account/next-step";
import { PlaceTop } from "@/components/account/places";
import { joinableOptions, packageTypes, SavedBefore } from "@/components/account/package-parts";
import { PlanCard } from "@/components/account/plan-card";
import { DesignPart, SetupPanel } from "@/components/account/setup-panel";
import { EmptySpace, type Joinable } from "@/components/account/second-invitation";
import { SkipTourButton } from "@/components/help/tour";
import type { Contact } from "@/components/site/design-request";
import { RoundIcon, type Picture } from "@/components/account/round-icons";
import { buttonClass, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DateIcon, EditIcon, PlaceIcon } from "@/components/ui/icons";
import { DataPage } from "@/components/ui/page";
import { hasTwoDesigns, offersGallery } from "@/config/plans";
import { ALBUM_NEWS } from "@/lib/albums";
import type { DesignView } from "@/lib/design";
import { coupleNames, eventLabel, otherType, startsAt } from "@/lib/draft";
import { EVENT_KINDS, isCoupleEvent } from "@/lib/event-types";
import { replySummary } from "@/lib/guests";
import { formatDate, timeLeft } from "@/lib/invitation";
import { sharedEvents } from "@/server/services/access";
import { myAlbums } from "@/server/services/albums";
import { myDesigns } from "@/server/services/designs";
import { joinableEvents, listPackages, type EventView, type PackageView } from "@/server/services/events";
import { listGuests } from "@/server/services/guests";
import { eventOrders } from "@/server/services/orders";
import { pageUser } from "@/server/session";

type Totals = { id: string; label: string } & ReturnType<typeof replySummary>;

/** Everything they can do, one round button each. */
function Places({ pack, totals }: { pack: PackageView; totals: Totals[] }) {
  const { main } = pack;
  const { eventType } = main.draft;
  const at = (path: string) => `${path}?event=${main.id}`;
  const places: [Picture, string, string][] = [
    ["invitation", "Invitation", "/app/studio"], ["guests", "Guest list", at("/app/guests")], ["replies", "Replies", at("/app/guests/replies")], ["tables", "Tables", at("/app/guests/tables")],
    ...(offersGallery(EVENT_KINDS[eventType].group) ? [["photos", "Photos", at("/app/guests/gallery")] as [Picture, string, string]] : []),
    ...(isCoupleEvent(eventType) ? [["checklist", "Checklist", at("/app/planner")], ["budget", "Budget", at("/app/planner/budget")], ["vendors", "Vendors", at("/app/planner/vendors")], ["drinks", "Drinks", at("/app/planner/drinks")]] as [Picture, string, string][] : []),
    ["publish", "Publish", `/app/pay/${main.id}`], ["family", "Family", "/app/members"], ["help", "Help", "/app/help"],
  ];
  return (
    <nav aria-label="Your places" className="mt-10 md:mt-12">
      <ul className="grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 md:gap-y-9">
        {places.map(([picture, label, href], i) => (
          <li key={picture}>
            <Link href={href} className="group mx-auto grid w-fit min-w-20 justify-items-center gap-2.5 text-center font-semibold md:text-lg"><span className="block w-18 md:w-22"><RoundIcon picture={picture} turn={i} /></span>{label}</Link>
          </li>
        ))}
      </ul>
      {totals.filter((item) => item.invited).map((item) => (
        <p key={item.id} className="mt-7">{totals.length > 1 && <strong>{item.label}: </strong>}{item.invited} {item.invited === 1 ? "invitation" : "invitations"}, {item.coming} people coming, {item.waiting} still to reply</p>
      ))}
    </nav>
  );
}

const chip = "inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-line bg-white px-4 font-medium hover:border-violet";

/** Their own invitation as it looks now, on a computer and a phone, and whether guests can see it. */
function Devices({ event }: { event: EventView }) {
  const page = (className: string) => <iframe src={`/my-invitation/${event.id}`} title="" aria-hidden="true" tabIndex={-1} loading="lazy" className={`pointer-events-none origin-top-left border-0 ${className}`} />;
  const edit = `/app/studio/${event.id}`;
  return (
    <div className="grid content-start justify-items-center gap-9 lg:sticky lg:self-start lg:top-8">
      <div className="relative isolate h-100 w-full max-w-88 lg:h-116 lg:max-w-none">
        <Lily leaf tone="yellow" className="absolute bottom-0 left-0 -z-10 h-76 -scale-x-100 lg:-bottom-3 lg:left-6 lg:z-10 lg:h-70" />
        <Lily leaf tone="white" className="absolute right-0 bottom-2 -z-10 h-84 lg:hidden" />
        {/* The computer shows only where there is room for it. */}
        <div className="absolute top-2 left-0 hidden w-[27.3rem] rounded-2xl bg-[#2b261b] p-2 shadow-[0_2rem_3rem_-1.5rem_rgb(70_55_10/0.55)] lg:block"><div className="h-[16.5rem] overflow-hidden rounded-lg bg-white">{page("h-[50rem] w-[80rem] scale-[0.33]")}</div></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 rounded-[2.1rem] bg-[#2b261b] p-1.5 shadow-[0_2rem_3rem_-1.5rem_rgb(70_55_10/0.6)] lg:top-28 lg:right-0 lg:left-auto lg:translate-x-0"><div className="h-95 w-45 overflow-hidden rounded-[1.75rem] bg-white lg:h-82">{page("h-[47.5rem] w-[22.5rem] scale-50")}</div></div>
      </div>
      <p className="flex max-w-full items-center gap-3 rounded-full border border-line bg-white py-1 pr-1.5 pl-5 shadow-[0_0.8rem_1.8rem_-1.2rem_rgb(90_70_10/0.5)]">
        <span aria-hidden="true" className={`size-3 shrink-0 rounded-full ${event.status === "published" ? "bg-[#1a9c50]" : "bg-[#e2a11f]"}`} />
        <span className="min-w-0 truncate">{event.status === "published" ? "Guests can see it" : "Guests cannot see it yet"}</span>
        <Link href={edit} aria-label="Change your invitation" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-mist"><EditIcon /></Link>
      </p>
    </div>
  );
}

function PackageCard({ welcome, pack, now, reason, totals, contact, designs, joinable }: { joinable: Joinable[]; /** The projects of these invitations. */ designs: DesignView[]; contact: Contact; pack: PackageView; now: number; reason?: string; totals: Totals[]; /** The offer of a tour. */ welcome?: ReactNode }) {
  const { plan, planOptions, planId, status } = pack.main;
  const mainType = eventLabel(pack.main.draft).toLowerCase();
  const secondType = otherType(pack.main.draft.eventType);
  const projects = projectsOf(pack);
  const twoDesigns = hasTwoDesigns(plan.id);
  const brief = briefOf(pack, designs);
  const coming = pack.events.map((event) => ({ event, left: timeLeft(startsAt(event.draft), now) })).filter((item) => item.left).sort((a, b) => a.event.draft.date.localeCompare(b.event.draft.date))[0];
  const days = coming?.left?.days;
  const allLive = pack.isPaid && pack.toPublish.length === 0;
  const designPart = (event: EventView) => (
    <DesignPart
      title={twoDesigns ? `Your ${projectName(pack, event)}` : "Your own design"}
      about={`Our team makes this design only for ${twoDesigns ? `your ${eventLabel(event.draft).toLowerCase()}` : "you"}. Tell us your idea to start.`}
      planId={plan.id} eventId={brief ? pack.main.id : event.id} parts={brief} contact={contact} design={designs.find((design) => design.eventId === event.id)}
    />
  );
  return (
    <div className="grid grid-cols-1">
      <div className="grid gap-x-12 gap-y-14 lg:grid-cols-[minmax(0,1fr)_28.5rem]">
        <div className="min-w-0">
          <h1 className="text-xl text-ink-soft md:text-2xl">Hello, {contact.name}</h1>
          <h2 className="mt-1 text-[clamp(3rem,6.6vw,5.5rem)] leading-[0.98]! wrap-break-word">{coupleNames(pack.main.draft)}</h2>
          <p className="mt-3">
            {coming ? `${days === 0 ? "Less than a day" : days === 1 ? "1 day" : `${days} days`} to the ${eventLabel(coming.event.draft).toLowerCase()}` : `Your ${packageTypes(pack)}`}, {plan.name} plan
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/app/studio/${pack.main.id}`} className={chip}><DateIcon />{formatDate(startsAt(pack.main.draft), "en", { day: "numeric", month: "long", year: "numeric" })}</Link>
            <Link href={`/app/studio/${pack.main.id}`} className={chip}><PlaceIcon /><span className="truncate">{pack.main.draft.venueName || "Add the venue"}</span></Link>
          </div>
          {allLive && <p className="mt-4 font-medium">{pack.coversBoth && pack.second ? "Both invitations are live." : "Your invitation is live."}</p>}
          <NextStep pack={pack} designs={designs} contact={contact} reason={reason} />
          <Places pack={pack} totals={totals} />
          {welcome}
        </div>
        <Devices event={pack.main} />
      </div>

      <section aria-label="Your websites" className="mt-12">
        <h3 className="mb-3 text-2xl">{pack.planCoversBoth ? "Your 2 websites" : "Your website"}</h3>
        <ul className={`grid grid-cols-1 gap-4 ${pack.planCoversBoth ? "lg:grid-cols-2" : ""}`}>
          {(pack.planCoversBoth ? pack.events : [pack.main]).map((event, i) => (
            <SetupPanel key={event.id} pack={pack} event={event} number={pack.planCoversBoth ? i + 1 : undefined}>{projects.some((project) => project.id === event.id) && designPart(event)}</SetupPanel>
          ))}
          {pack.hasEmptySpace && secondType && <EmptySpace eventId={pack.main.id} type={secondType} joinable={joinable} ownDesign={twoDesigns} />}
        </ul>
      </section>

      {status !== "payment_submitted" && !pack.isWaiting && (
        <section aria-label="Plan and payment" className="mt-12 grid grid-cols-1 justify-items-start gap-3">
          <h3 className="text-2xl">Plan and payment</h3>
          <PlanCard type={mainType} eventId={pack.main.id} plan={plan} options={planOptions} paidPlanId={planId} contact={contact} ideaBelow />
          {status === "draft" && <ButtonLink href={`/app/pay/${pack.main.id}`} variant="secondary">Pay and publish</ButtonLink>}
        </section>
      )}
      <SavedBefore pack={pack} designs={designs.filter((design) => !projects.some((event) => event.id === design.eventId))} />
    </div>
  );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/app">, "searchParams">) {
  const user = await pageUser();
  if (user.role === "admin") redirect("/admin");
  const [packages, shared, designs, albums] = await Promise.all([listPackages(user), sharedEvents(user), myDesigns(user), myAlbums(user)]);
  // One event at a time, the newest first, so the page stays short.
  const { event: wanted } = await searchParams;
  const pack = packages.find((item) => item.events.some((event) => event.id === wanted)) ?? packages.at(-1);
  const [guests, orders, drafts] = pack ? await Promise.all([
    listGuests(user, pack.main.id),
    pack.main.status === "rejected" ? eventOrders(user, pack.main.id) : [],
    pack.hasEmptySpace ? joinableEvents(user, pack.main.draft) : [],
  ]) : [[], [], []];
  const now = new Date().getTime();
  return (
    <div className="grid grid-cols-1 gap-8">
      {!pack && <PlaceTop title={`Hello, ${user.name}`} />}
      {packages.length === 0 && shared.length === 0 && albums.length === 0 && (
        <Card className="grid justify-items-start gap-4"><p>You have no invitations yet.</p><div className="flex flex-wrap gap-2"><ButtonLink href="/designs">Choose a design</ButtonLink><ButtonLink href="/albums" variant="secondary">See photo websites</ButtonLink></div></Card>
      )}
      {packages.length > 1 && (
        <nav aria-label="Your events" className="flex flex-wrap gap-2">
          {[...packages].reverse().map((item) => (
            <Link key={item.main.id} href={`/app?event=${item.main.id}`} aria-current={item === pack ? "page" : undefined} className={buttonClass(item === pack ? "primary" : "secondary", "max-w-full wrap-anywhere")}>{coupleNames(item.main.draft)}, {packageTypes(item)}</Link>
          ))}
        </nav>
      )}
      {pack && (
        <PackageCard
          key={pack.main.id} pack={pack} now={now}
          welcome={!user.tourSeen && <div className="mt-8 flex flex-wrap items-center gap-y-1"><p className="mr-2">New here? See the main pages in one minute.</p><ButtonLink href="/app?tour=1" variant="quiet" className="max-sm:-ml-4">Take the tour</ButtonLink><SkipTourButton /></div>}
          reason={orders[0]?.reason} contact={{ name: user.name, phone: user.phone }}
          totals={pack.events.map((event) => ({ id: event.id, label: eventLabel(event.draft), ...replySummary(guests, event.id) }))}
          joinable={joinableOptions(drafts.map((event) => ({ id: event.id, draft: event.draft })))}
          designs={designs.filter((item) => pack.events.some((event) => event.id === item.eventId))}
        />
      )}
      {shared.length > 0 && (
        <Card className="grid grid-cols-1 gap-4">
          <h2 className="text-2xl">Events you help with</h2>
          <ul className="divide-y divide-line border-t border-line">{shared.map((event) => (
            <li key={event.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><span className="text-xl wrap-anywhere">{coupleNames(event.draft)}, {eventLabel(event.draft).toLowerCase()}</span><span className="flex flex-wrap gap-2"><ButtonLink href={`/app/guests?event=${event.id}`} variant="secondary">Guests</ButtonLink>{isCoupleEvent(event.draft.eventType) && <ButtonLink href={`/app/planner?event=${event.id}`} variant="secondary">Planner</ButtonLink>}</span></li>
          ))}</ul>
        </Card>
      )}
      {albums.length > 0 && (
        <Card className="grid grid-cols-1 gap-4">
          <h2 className="text-2xl">{albums.length === 1 ? "Your photo website" : "Your photo websites"}</h2>
          <ul className="divide-y divide-line border-t border-line">{albums.map((album) => (
            <li key={album.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="min-w-0"><span className="block text-xl">{album.title}</span><span className="block">{ALBUM_NEWS[album.stage]}</span><span className="block text-ink-soft">{album.photos} of {album.maxPhotos} photos added{album.hasNews && ". Our team wrote to you."}</span></span>
              <ButtonLink href={`/app/albums/${album.id}`} variant={packages.length === 0 || album.hasNews ? "primary" : "secondary"}>Open<span className="sr-only"> {album.title}</span></ButtonLink>
            </li>
          ))}</ul>
        </Card>
      )}
      {(packages.length > 0 || albums.length > 0) && <div className="flex flex-wrap gap-2"><ButtonLink href="/designs" variant="secondary">{packages.length > 0 ? "Create another invitation" : "Create an invitation"}</ButtonLink><ButtonLink href="/albums" variant="secondary">Ask for a photo website</ButtonLink></div>}
    </div>
  );
}

export default function AppHomePage({ searchParams }: PageProps<"/app">) {
  return <DataPage><Dashboard searchParams={searchParams} /></DataPage>;
}
