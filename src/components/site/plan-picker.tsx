"use client";

import { useState } from "react";
import { Laptop, PhoneView } from "@/components/site/devices";
import { DesignRequestSheet } from "@/components/site/design-request";
import { Button, ButtonLink } from "@/components/ui/button";
import { Rail, RAIL_CARD } from "@/components/ui/rail";
import { formatLkr, GUEST_GALLERY_PRICE, PLAN_GROUP_LABELS, PLAN_GROUPS, plansFor, PRICES_PROVISIONAL, type Plan, type PlanGroup } from "@/config/plans";
import type { TemplateEntry } from "@/lib/templates";

/** Two rings, a cake, a case and a pram. */
const ICONS: Record<PlanGroup, string> = {
  wedding: "M14.500 14.500a5.500 5.500 0 1 1-11 0 5.500 5.500 0 0 1 11 0zM12 9.600a5.500 5.500 0 1 1 0 9.800M7.500 9l-1.500-3 1.500-2h3L12 6l-1.500 3",
  birthday: "M4 20.500h16v-8H4zM4 16c1.300 0 1.300 1 2.700 1s1.300-1 2.600-1 1.400 1 2.700 1 1.300-1 2.700-1 1.300 1 2.600 1 1.400-1 2.700-1M12 12.500v-4M12 6c1-1.200 1-2 0-3-1 1-1 1.800 0 3z",
  corporate: "M3.500 8h17v11.500h-17zM9 8V5h6v3M3.500 13h17M12 12v2.500",
  "baby-shower": "M4 11h16a8 7 0 0 1-16 0zM12 11V4a8 7 0 0 1 8 7M4 11L2.500 7.500M8 20.500a1.300 1.300 0 1 0 0-.1M16 20.500a1.300 1.300 0 1 0 0-.1",
};

/** An invitation that is not drawn yet: the customer's own design. */
function Sketch({ className }: { className: string }) {
  return (
    <span className={`@container absolute block ${className}`}>
      <span className="flex aspect-9/19 w-full flex-col items-center rounded-[13cqw] border-2 border-dashed border-violet-deep/45 bg-white px-[12cqw] pt-[22cqw] text-violet-deep">
        <svg viewBox="0 0 24 24" className="w-[26cqw] fill-none stroke-current stroke-[1.2]"><path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19 4 20zM14.500 6l3.500 3.500" /></svg>
        <span className="mt-[9cqw] font-display text-[17cqw] leading-none">Your idea</span>
        <span className="mt-[12cqw] h-px w-full bg-violet-deep/30" />
        <span className="mt-[9cqw] h-px w-3/4 bg-violet-deep/30" />
        <span className="mt-[9cqw] h-px w-1/2 bg-violet-deep/30" />
      </span>
    </span>
  );
}

/** What the customer gets, as a picture: one website or two, ready-made or their own. */
function Picture({ plan, designs: [first, second] }: { plan: Plan; designs: TemplateEntry[] }) {
  const left = "top-[24%] left-[9%] w-[39%]", right = "top-[11%] right-[9%] w-[39%]", middle = "top-[13%] left-1/2 w-[43%] -translate-x-1/2";
  if (plan.customDesign) return plan.invitations === 2 ? <><Sketch className={left} /><Sketch className={right} /></> : <Sketch className={middle} />;
  if (plan.group === "corporate") return <><Laptop src={first.wide} className="top-[15%] left-[9%] w-[76%]" /><PhoneView src={first.thumbnail} className="top-[36%] right-[7%] w-[25%]" /></>;
  return plan.invitations === 2 ? <><PhoneView src={first.thumbnail} className={left} /><PhoneView src={second.thumbnail} className={right} /></> : <PhoneView src={first.thumbnail} className={middle} />;
}

const Mark = ({ add }: { add: boolean }) => <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 size-5 shrink-0 fill-none stroke-current stroke-[1.8]"><path d={add ? "M12 5.500v13M5.500 12h13" : "M5 12.500l4.500 4.500L19 7.500"} /></svg>;

function PlanCardBig({ plan, designs, beside, onIdea }: { plan: Plan; designs: TemplateEntry[]; /** On computers the picture stands beside the words. */ beside: boolean; onIdea: () => void }) {
  const dark = Boolean(plan.popular);
  const button = `w-full px-3 ${dark ? "border border-ivory" : ""}`;
  return (
    <li className={`${RAIL_CARD} flex flex-col overflow-hidden rounded-lg sm:w-auto sm:max-w-none ${beside ? "lg:flex-row" : ""} ${dark ? "bg-violet-deep text-ivory" : "bg-[#fdfdfc] text-violet-deep"}`}>
      <div aria-hidden="true" className={`relative aspect-3/2 shrink-0 overflow-hidden md:aspect-5/4 ${beside ? "lg:aspect-auto lg:w-[46%]" : ""} ${dark ? "bg-[#45552f]" : "bg-[#eceff0]"}`}>
        {/* The phones keep their place and size when the card is taller than its picture. */}
        <span className={beside ? "absolute inset-x-0 top-0 block aspect-3/2 md:aspect-5/4 lg:top-1/2 lg:aspect-4/5 lg:-translate-y-1/2" : "absolute inset-0 block"}><Picture plan={plan} designs={designs} /></span>
      </div>
      <div className="flex flex-1 flex-col p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h3 className="text-[1.7rem] leading-tight lg:text-3xl">{plan.name}</h3>
          {plan.popular && <p className="rounded-full bg-ivory px-3 py-1 text-sm font-semibold text-violet-deep">Most popular</p>}
        </div>
        {plan.bestFor && <p className="mt-1 opacity-80">{plan.bestFor}</p>}
        <p className="mt-4 font-display text-[2.6rem] leading-none whitespace-nowrap lg:text-5xl">{formatLkr(plan.price)}</p>
        <ul className="mt-5 mb-6 grid flex-1 content-start gap-2.5 border-t border-current/20 pt-5">
          {[plan.whatYouGet, plan.customDesign ? plan.invitations === 2 && "2 invitation websites" : plan.design, plan.guestGallery === "included" ? "Guest gallery, free" : undefined].map((line) => line && <li key={line} className="flex gap-2.5"><Mark add={false} />{line}</li>)}
          {plan.guestGallery === "addon" && <li className="flex gap-2.5 opacity-80"><Mark add /><span>Guest gallery, if you want it: <span className="whitespace-nowrap">{formatLkr(GUEST_GALLERY_PRICE)}</span></span></li>}
          {/* A customized plan starts with a talk about the idea, so it has no "Start free". */}
          {plan.customDesign && <li className="flex gap-2.5"><Mark add={false} />Tell us your idea, and we will contact you soon</li>}
        </ul>
        {plan.customDesign
          ? <Button variant={dark ? "light" : "secondary"} className={button} aria-label={`Tell us your idea for ${plan.name}`} onClick={onIdea}>Tell us your idea</Button>
          : <ButtonLink variant={dark ? "light" : "secondary"} href={`/sign-up?plan=${plan.id}`} className={button} aria-label={`Start with ${plan.name}`}>Start free</ButtonLink>}
      </div>
    </li>
  );
}

export function PlanPicker({ designs }: { /** Two for each kind of event, for the pictures. */ designs: Record<PlanGroup, TemplateEntry[]> }) {
  const [group, setGroup] = useState<PlanGroup>("wedding");
  const [idea, setIdea] = useState<string | null>(null);
  const plans = plansFor(group);
  return (
    <div>
      <div role="group" aria-label="Event type" className="grid grid-cols-2 gap-2 rounded-2xl bg-violet-deep p-2 md:grid-cols-4 md:gap-3 md:p-3">
        {PLAN_GROUPS.map((one) => (
          <button key={one} type="button" aria-pressed={one === group} onClick={() => setGroup(one)} className="flex min-h-22 flex-col items-start justify-between gap-2 rounded-xl px-3.5 py-3 text-left text-ivory transition-colors hover:bg-ivory/12 aria-pressed:bg-(--sun) aria-pressed:text-violet-deep md:min-h-20 md:flex-row md:items-center md:justify-start md:gap-4 md:px-5">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 shrink-0 fill-none stroke-current stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round] md:size-8"><path d={ICONS[one]} /></svg>
            <span className="font-display text-[1.2rem] leading-[1.1] md:text-2xl">{PLAN_GROUP_LABELS[one]}</span>
          </button>
        ))}
      </div>
      <div className="h-6 md:h-8" />
      <Rail key={group} label="Plans" wide={`sm:mx-0 sm:grid sm:gap-5 sm:overflow-visible sm:px-0 lg:gap-6 ${plans.length > 2 ? "md:grid-cols-3" : "sm:grid-cols-2"}`}>
        {plans.map((plan) => <PlanCardBig key={plan.id} plan={plan} designs={designs[group]} beside={plans.length < 3} onIdea={() => setIdea(plan.id)} />)}
      </Rail>
      {idea && <DesignRequestSheet planId={idea} onClose={() => setIdea(null)} />}
      <p className="mt-6 text-ink-soft">
        One payment, with no yearly or renewal fees.
        {PRICES_PROVISIONAL && " Prices are still to be confirmed."}
      </p>
    </div>
  );
}
