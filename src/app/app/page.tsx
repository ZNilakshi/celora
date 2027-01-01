import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { PlaceIcon, type PlacePicture } from "@/components/account/place-icons";
import { briefOf, NextStep, projectName, projectsOf } from "@/components/account/next-step";
import { PlaceTop } from "@/components/account/places";
import { joinableOptions, packageTypes, SavedBefore } from "@/components/account/package-parts";
import { PlanCard } from "@/components/account/plan-card";
import { EmptySpace, type Joinable } from "@/components/account/second-invitation";
import { DesignPart, Websites } from "@/components/account/websites";
import { SkipTourButton } from "@/components/help/tour";
import type { Contact } from "@/components/site/design-request";
import { buttonClass, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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

type Album = Awaited<ReturnType<typeof myAlbums>>[number];
type Totals = { id: string; label: string } & ReturnType<typeof replySummary>;

/** Everything they can do, in three groups, each with its own picture. */
function Places({ pack, totals, albums }: { pack: PackageView; totals: Totals[]; albums: Album[] }) {
  const { main } = pack;
  const { eventType } = main.draft;
  const at = (path: string) => `${path}?event=${main.id}`;
  type Place = [PlacePicture, string, string];
  const groups: [string, Place[]][] = [
    ["Guests", [["guests", "Guest list", at("/app/guests")], ["replies", "Replies", at("/app/guests/replies")], ["tables", "Tables", at("/app/guests/tables")], ...(offersGallery(EVENT_KINDS[eventType].group) ? [["photos", "Photos", at("/app/guests/gallery")] as Place] : [])]],
    ...(isCoupleEvent(eventType) ? [["Planning", [["checklist", "Checklist", at("/app/planner")], ["budget", "Budget", at("/app/planner/budget")], ["vendors", "Vendors", at("/app/planner/vendors")], ["drinks", "Drinks", at("/app/planner/drinks")]]] as [string, Place[]]] : []),
    ["More", [["payment", "Payment", `/app/pay/${main.id}`], ["family", "Family", "/app/members"], ...albums.map(({ id, hasNews }): Place => ["website", hasNews ? "Photo website, new message" : "Photo website", `/app/albums/${id}`]), ["help", "Help", "/app/help"]]],
  ];
  return (
    <nav aria-label="Your places" className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-3">
      {groups.map(([title, links]) => (
        <div key={title}>
          <h3 className="mb-4 text-2xl md:text-3xl">{title}</h3>
          <ul className="grid grid-cols-4 gap-x-2 gap-y-5 sm:gap-x-6 lg:gap-x-2">
            {links.map(([picture, label, href]) => (
              <li key={href}><Link href={href} className="group mx-auto grid w-full max-w-28 justify-items-center gap-2.5 text-center text-[0.9375rem] leading-tight font-medium md:text-base"><span className="w-16 md:w-[4.5rem]"><PlaceIcon picture={picture} /></span>{label}</Link></li>
            ))}
          </ul>
        </div>
      ))}
      {totals.filter((item) => item.invited).map((item) => (
        <p key={item.id} className="lg:col-span-3">{totals.length > 1 && <strong>{item.label}: </strong>}{item.invited} {item.invited === 1 ? "invitation" : "invitations"}, {item.coming} people coming, {item.waiting} still to reply</p>
      ))}
    </nav>
  );
}

function PackageCard({ albums, welcome, pack, now, reason, totals, contact, designs, joinable }: { joinable: Joinable[]; /** The projects of these invitations. */ designs: DesignView[]; contact: Contact; pack: PackageView; now: number; reason?: string; totals: Totals[]; /** The offer of a tour. */ welcome?: ReactNode; albums: Album[] }) {
  const { plan, planOptions, planId, status } = pack.main;
  const mainType = eventLabel(pack.main.draft).toLowerCase();
  const secondType = otherType(pack.main.draft.eventType);
  const projects = projectsOf(pack);
  const twoDesigns = hasTwoDesigns(plan.id);
  const brief = briefOf(pack, designs);
  const coming = pack.events.map((event) => ({ event, left: timeLeft(startsAt(event.draft), now) })).filter((item) => item.left).sort((a, b) => a.event.draft.date.localeCompare(b.event.draft.date))[0];
  const days = coming?.left?.days;
  const allLive = pack.isPaid && pack.toPublish.length === 0;
  const two = pack.planCoversBoth && Boolean(pack.second || pack.hasEmptySpace); // each has its own date, under its phone
  const designPart = (event: EventView) => (
    <DesignPart
      key={event.id}
      title={twoDesigns ? `Your ${projectName(pack, event)}` : "Your own design"}
      about={`Our team makes this design only for ${twoDesigns ? `your ${eventLabel(event.draft).toLowerCase()}` : "you"}. Tell us your idea to start.`}
      planId={plan.id} eventId={brief ? pack.main.id : event.id} parts={brief} contact={contact} design={designs.find((design) => design.eventId === event.id)}
    />
  );
  return (
    <div className="grid grid-cols-1">
      <div className="grid gap-x-12 gap-y-14 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_28.5rem]">
        <div className="min-w-0">
          <h1 className="text-xl text-ink-soft md:text-2xl">Hello, {contact.name}</h1>
          <h2 className="mt-1 text-[clamp(3rem,6.6vw,5.5rem)] leading-[0.98]! wrap-break-word">{coupleNames(pack.main.draft)}</h2>
          <p className="mt-3">
            {coming ? `${days === 0 ? "Less than a day" : days === 1 ? "1 day" : `${days} days`} to the ${eventLabel(coming.event.draft).toLowerCase()}` : `Your ${packageTypes(pack)}`}, {plan.name} plan
          </p>
          {!two && <p className="text-ink-soft">{formatDate(startsAt(pack.main.draft), "en", { day: "numeric", month: "long", year: "numeric" })}{pack.main.draft.venueName && `, ${pack.main.draft.venueName}`}</p>}
          {allLive && <p className="mt-4 font-medium">{pack.coversBoth && pack.second ? "Both invitations are live." : "Your invitation is live."}</p>}
          <NextStep pack={pack} designs={designs} contact={contact} reason={reason} />
        </div>
        <div className="min-w-0 lg:col-start-2">
          <Websites pack={pack}>{pack.hasEmptySpace && secondType && <EmptySpace eventId={pack.main.id} type={secondType} joinable={joinable} ownDesign={twoDesigns} />}</Websites>
        </div>
        <div className="min-w-0 lg:col-span-2"><Places pack={pack} totals={totals} albums={albums} />{welcome}</div>
      </div>

      {projects.length > 0 && <div className={`mt-12 grid grid-cols-1 gap-5 ${projects.length > 1 ? "lg:grid-cols-2" : ""}`}>{projects.map(designPart)}</div>}
      <div className="mt-12 grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        {status !== "payment_submitted" && !pack.isWaiting && (
          <PlanCard type={mainType} eventId={pack.main.id} plan={plan} options={planOptions} paidPlanId={planId} contact={contact} ideaBelow>
            {/* When the one thing to do now is something else. */}
            {status === "draft" && projects.length > 0 && <ButtonLink href={`/app/pay/${pack.main.id}`} variant="secondary">Pay and publish</ButtonLink>}
          </PlanCard>
        )}
      </div>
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
  const photoSites = !pack && albums.length > 0 && (
    <section aria-label="Your photo websites" className="grid grid-cols-1 gap-4 rounded-3xl border border-line bg-white p-5 md:p-7">
      {albums.map((album) => (
        <div key={album.id} className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="min-w-0 flex-1 basis-40"><h3 className="text-2xl">{album.title}</h3><p>{album.hasNews ? "Our team wrote to you." : ALBUM_NEWS[album.stage]}</p></div>
          <ButtonLink href={`/app/albums/${album.id}`}>Open<span className="sr-only"> {album.title}</span></ButtonLink>
        </div>
      ))}
    </section>
  );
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
          key={pack.main.id} pack={pack} now={now} albums={albums}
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
      {photoSites}
      {(packages.length > 0 || albums.length > 0) && <div className="flex flex-wrap justify-center gap-2"><ButtonLink href="/designs" variant="quiet">{packages.length > 0 ? "Create another invitation" : "Create an invitation"}</ButtonLink>{albums.length === 0 && <ButtonLink href="/albums" variant="quiet">Ask for a photo website</ButtonLink>}</div>}
    </div>
  );
}

export default function AppHomePage({ searchParams }: PageProps<"/app">) {
  return <DataPage><Dashboard searchParams={searchParams} /></DataPage>;
}
