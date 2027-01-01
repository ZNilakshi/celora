import type { ReactNode } from "react";
import { PublishButton } from "@/components/account/event-actions";
import { publishLabel, waitsForDesign } from "@/components/account/package-parts";
import { DesignRequestButton, type Contact } from "@/components/site/design-request";
import { ButtonLink } from "@/components/ui/button";
import { ChevronIcon } from "@/components/ui/icons";
import { formatLkr, hasTwoDesigns } from "@/config/plans";
import type { BriefPart, DesignView } from "@/lib/design";
import { eventLabel } from "@/lib/draft";
import type { EventView, PackageView } from "@/server/services/events";

/** The invitations that get a design of their own. One design can also cover both. */
export const projectsOf = (pack: PackageView): EventView[] => (hasTwoDesigns(pack.main.plan.id) ? pack.events : pack.main.plan.customDesign ? [pack.main] : []);
export const projectName = (pack: PackageView, event: EventView) => (hasTwoDesigns(pack.main.plan.id) ? `${eventLabel(event.draft).toLowerCase()} design` : "own design");

/** What the idea form still asks on a plan with two designs: each event whose design has not started. */
export function briefOf(pack: PackageView, designs: DesignView[]): BriefPart[] | undefined {
  if (!hasTwoDesigns(pack.main.plan.id)) return undefined;
  return (["wedding", "homecoming"] as const).flatMap((type) => {
    const event = pack.events.find((item) => item.draft.eventType === type);
    if (event && designs.some((design) => design.eventId === event.id)) return [];
    return [{ type, id: event?.id }];
  });
}

/** The one thing to do now. The first that fits wins. */
function step(pack: PackageView, designs: DesignView[], contact: Contact, reason?: string): { title: string; text: ReactNode; action?: ReactNode } {
  const { main } = pack;
  const { status, plan, planId } = main;
  const pay = `/app/pay/${main.id}`;
  const publish = publishLabel(pack);
  const projects = projectsOf(pack).map((event) => ({ event, name: projectName(pack, event), design: designs.find((design) => design.eventId === event.id) }));
  const ready = projects.find(({ design }) => design?.stage === "review");
  const noIdea = projects.find(({ design }) => !design);
  const making = projects.find(({ design }) => design && design.stage !== "approved");
  const unpublishedWait = pack.toPublish.length > 0 && pack.events.some((event) => pack.toPublish.includes(event.id) && waitsForDesign(pack, event));

  if (status === "rejected") return { title: "Send your bank slip again", text: <>We could not accept your bank slip.{reason && <> Reason: <strong>{reason}</strong></>}</>, action: <ButtonLink href={pay}>Send a new bank slip</ButtonLink> };
  if (ready) return { title: `Check your ${ready.name}`, text: "It is ready. Look at it, then approve it or ask for changes.", action: <ButtonLink href={`/app/design/${ready.event.id}`}>Check the design</ButtonLink> };
  const brief = briefOf(pack, designs);
  if (noIdea) return { title: brief && brief.length > 1 ? "Tell us about your wedding and homecoming" : `Tell us your idea for your ${noIdea.name}`, text: brief && brief.length > 1 ? "Write a few words about each design. We will contact you, and you can send messages and pictures to our team." : "Write a few words about colours, a theme or anything you like. We will contact you, and you can send messages and pictures here.", action: <DesignRequestButton key={noIdea.event.id} variant="primary" planId={plan.id} contact={contact} eventId={brief ? main.id : noIdea.event.id} parts={brief} /> };
  if (status === "draft") return { title: "Pay to publish", text: `Check your details below first. One payment of ${formatLkr(plan.price)} covers everything in the ${plan.name} plan.`, action: <ButtonLink href={pay}>Pay {formatLkr(plan.price)}</ButtonLink> };
  if (status === "payment_submitted" || pack.isWaiting) return { title: "Nothing to do now", text: "We are checking your bank slip. This page changes when it is approved.", action: <ButtonLink href={pay} variant="secondary">See my payment</ButtonLink> };
  if (plan.id !== planId) return { title: `Pay for the ${plan.name} plan`, text: "You pay only the difference.", action: <ButtonLink href={pay}>Pay the difference</ButtonLink> };
  if (publish && !unpublishedWait) return { title: pack.toPublish.length ? "Publish" : "Show your guests the changes", text: pack.toPublish.length ? "Your payment is approved. Check the date, venue and words below, then publish." : "You have changes your guests cannot see yet.", action: <PublishButton eventId={main.id} label={publish} /> };
  if (making) return { title: "Nothing to do now", text: `Our team is working on your ${making.name}. News and pictures appear in your messages.`, action: <ButtonLink href={`/app/design/${making.event.id}`}>Open messages</ButtonLink> };
  return { title: "Send your guests their links", text: "Each guest gets a private link, so they can reply.", action: <ButtonLink href={`/app/guests?event=${main.id}`}>Go to guests</ButtonLink> };
}

export function NextStep({ pack, designs, contact, reason }: { pack: PackageView; designs: DesignView[]; contact: Contact; reason?: string }) {
  const { title, text, action } = step(pack, designs, contact, reason);
  const publish = publishLabel(pack);
  const main = pack.events.find((event) => waitsForDesign(pack, event)) ?? pack.main;
  // A paid customer may publish at any time, also while the design is being made.
  const early = publish && pack.toPublish.length > 0 && pack.events.some((event) => pack.toPublish.includes(event.id) && waitsForDesign(pack, event));
  return (
    <section aria-label="What to do next" className="mt-6 grid grid-cols-1 justify-items-start gap-2.5 rounded-3xl border border-line bg-white p-6 md:p-8">
      <p className="text-ink-soft">What to do next</p>
      <h3 className="text-2xl md:text-3xl">{title}</h3>
      <p>{text}</p>
      {action}
      {early && (
        <details className="group w-full border-t border-line pt-2">
          <summary className="flex min-h-11 w-fit list-none items-center gap-1 font-semibold [&::-webkit-details-marker]:hidden">Need the links before your design is ready?<span aria-hidden="true" className="group-open:rotate-180"><ChevronIcon /></span></summary>
          <div className="grid justify-items-start gap-3 pt-1 pb-2">
            <p>You can publish now. Guests see the ready-made {main.templateName} design first. Your own design takes its place on the same links when you approve it.</p>
            <PublishButton eventId={main.id} label={publish} />
          </div>
        </details>
      )}
    </section>
  );
}
