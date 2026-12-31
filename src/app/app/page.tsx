import Link from "next/link";
import { redirect } from "next/navigation";
import { briefOf, NextStep, projectName, projectsOf } from "@/components/account/next-step";
import { joinableOptions, packageTypes, SavedBefore } from "@/components/account/package-parts";
import { PlanCard } from "@/components/account/plan-card";
import { DesignPart, SetupPanel } from "@/components/account/setup-panel";
import { EmptySpace, type Joinable } from "@/components/account/second-invitation";
import { SkipTourButton } from "@/components/help/tour";
import type { Contact } from "@/components/site/design-request";
import { buttonClass, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage } from "@/components/ui/page";
import { hasTwoDesigns } from "@/config/plans";
import { ALBUM_NEWS } from "@/lib/albums";
import type { DesignView } from "@/lib/design";
import { coupleNames, eventLabel, otherType, startsAt } from "@/lib/draft";
import { isCoupleEvent } from "@/lib/event-types";
import { replySummary } from "@/lib/guests";
import { timeLeft } from "@/lib/invitation";
import { sharedEvents } from "@/server/services/access";
import { myAlbums } from "@/server/services/albums";
import { myDesigns } from "@/server/services/designs";
import { joinableEvents, listPackages, type EventView, type PackageView } from "@/server/services/events";
import { listGuests } from "@/server/services/guests";
import { eventOrders } from "@/server/services/orders";
import { pageUser } from "@/server/session";

type Totals = { id: string; label: string } & ReturnType<typeof replySummary>;
function GuestTotals({ totals, planner }: { planner: boolean; totals: Totals[] }) {
  const main = totals[0];
  return (
    <div className="grid grid-cols-1 gap-3 pt-7">
      <h3 className="text-2xl">{planner ? "Guests and planning" : "Guests"}</h3>
      {totals.some((item) => item.invited) ? totals.map((item) => (
        <p key={item.id}>{totals.length > 1 && <strong>{item.label}: </strong>}{item.invited} {item.invited === 1 ? "invitation" : "invitations"}, {item.coming} people coming, {item.waiting} still to reply</p>
      )) : <p>Add your guests now, so their links are ready when you publish.</p>}
      <div className="flex flex-wrap gap-2">
        <ButtonLink href={`/app/guests?event=${main.id}`} variant="secondary">Manage guests</ButtonLink>
        {planner && <><ButtonLink href={`/app/planner?event=${main.id}`} variant="secondary">Checklist</ButtonLink>
        <ButtonLink href={`/app/planner/budget?event=${main.id}`} variant="secondary">Budget</ButtonLink>
        <ButtonLink href={`/app/planner/vendors?event=${main.id}`} variant="secondary">Vendors</ButtonLink></>}
      </div>
    </div>
  );
}

function PackageCard({ pack, now, reason, totals, contact, designs, joinable }: { joinable: Joinable[]; /** The projects of these invitations. */ designs: DesignView[]; contact: Contact; pack: PackageView; now: number; reason?: string; totals: Totals[] }) {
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
    <Card>
      <h2 className="text-3xl wrap-break-word">{coupleNames(pack.main.draft)}</h2>
      <p className="text-ink-soft">
        {coming ? `${days === 0 ? "Less than a day" : days === 1 ? "1 day" : `${days} days`} to the ${eventLabel(coming.event.draft).toLowerCase()}` : `Your ${packageTypes(pack)}`}, {plan.name} plan
      </p>
      {allLive && <p className="font-medium">{pack.coversBoth && pack.second ? "Both invitations are live." : "Your invitation is live."}</p>}
      <NextStep pack={pack} designs={designs} contact={contact} reason={reason} />

      <section aria-label="Your websites" className="mt-7">
        <h3 className="mb-3 text-2xl">{pack.planCoversBoth ? "Your 2 websites" : "Your website"}</h3>
        <ul className={`grid grid-cols-1 gap-4 ${pack.planCoversBoth ? "lg:grid-cols-2" : ""}`}>
          {(pack.planCoversBoth ? pack.events : [pack.main]).map((event, i) => (
            <SetupPanel key={event.id} pack={pack} event={event} number={pack.planCoversBoth ? i + 1 : undefined}>{projects.some((project) => project.id === event.id) && designPart(event)}</SetupPanel>
          ))}
          {pack.hasEmptySpace && secondType && <EmptySpace eventId={pack.main.id} type={secondType} joinable={joinable} ownDesign={twoDesigns} />}
        </ul>
      </section>

      {status !== "payment_submitted" && !pack.isWaiting && (
        <section aria-label="Plan and payment" className="mt-7 grid grid-cols-1 justify-items-start gap-3">
          <h3 className="text-2xl">Plan and payment</h3>
          <PlanCard type={mainType} eventId={pack.main.id} plan={plan} options={planOptions} paidPlanId={planId} contact={contact} ideaBelow />
          {status === "draft" && <ButtonLink href={`/app/pay/${pack.main.id}`} variant="secondary">Pay and publish</ButtonLink>}
        </section>
      )}
      <SavedBefore pack={pack} designs={designs.filter((design) => !projects.some((event) => event.id === design.eventId))} />
      <GuestTotals totals={totals} planner={isCoupleEvent(pack.main.draft.eventType)} />
    </Card>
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
    <div className="grid grid-cols-1 max-w-5xl gap-6">
      <h1 className="text-4xl md:text-5xl">Hello, {user.name}</h1>
      {!user.tourSeen && packages.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-indigo bg-paper px-5 py-3"><p>New here? See the main pages in one minute.</p><div className="flex flex-wrap items-center gap-1"><ButtonLink href="/app?tour=1" variant="secondary">Take the tour</ButtonLink><SkipTourButton /></div></div>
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
          key={pack.main.id} pack={pack} now={now} reason={orders[0]?.reason} contact={{ name: user.name, phone: user.phone }}
          totals={pack.events.map((event) => ({ id: event.id, label: eventLabel(event.draft), ...replySummary(guests, event.id) }))}
          joinable={joinableOptions(drafts.map((event) => ({ id: event.id, draft: event.draft })))}
          designs={designs.filter((item) => pack.events.some((event) => event.id === item.eventId))}
        />
      )}
      {(packages.length > 0 || albums.length > 0) && <div className="flex flex-wrap gap-2"><ButtonLink href="/designs" variant="secondary">{packages.length > 0 ? "Create another invitation" : "Create an invitation"}</ButtonLink><ButtonLink href="/albums" variant="secondary">Ask for a photo website</ButtonLink></div>}
    </div>
  );
}

export default function AppHomePage({ searchParams }: PageProps<"/app">) {
  return <DataPage><Dashboard searchParams={searchParams} /></DataPage>;
}
