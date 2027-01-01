"use client";

import { useState } from "react";
import { DesignRequestSheet } from "@/components/site/design-request";
import { Button, ButtonLink } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip-group";
import { Rail, RAIL_CARD } from "@/components/ui/rail";
import { formatLkr, GUEST_GALLERY_PRICE, PLAN_GROUP_LABELS, PLAN_GROUPS, plansFor, PRICES_PROVISIONAL, type Plan, type PlanGroup } from "@/config/plans";

const OPTIONS = PLAN_GROUPS.map((value) => ({ value, label: PLAN_GROUP_LABELS[value] }));

function rows(plan: Plan): [string, string][] {
  return [
    ["Best for", plan.bestFor],
    ["You get", plan.whatYouGet],
    ["Design", plan.design],
    ["Guest gallery", plan.guestGallery === "included" ? "Free" : plan.guestGallery === "addon" ? `Add ${formatLkr(GUEST_GALLERY_PRICE)}` : undefined],
  ].filter((row): row is [string, string] => Boolean(row[1]));
}

export function PlanPicker() {
  const [group, setGroup] = useState<PlanGroup>("wedding");
  const [idea, setIdea] = useState<string | null>(null);
  const plans = plansFor(group);
  return (
    <div>
      <ChipGroup label="Event type" options={OPTIONS} value={group} onChange={setGroup} />
      <div className="h-6" />
      <Rail key={group} label="Plans" wide={`sm:mx-0 sm:grid sm:gap-5 sm:overflow-visible sm:px-0 sm:grid-cols-2 ${plans.length > 2 ? "lg:grid-cols-4" : "max-w-3xl"}`}>
        {plans.map((plan) => (
          <li key={plan.id} className={`${RAIL_CARD} flex flex-col border bg-paper p-5 sm:w-auto sm:max-w-none ${plan.popular ? "border-indigo ring-1 ring-indigo" : "border-line"}`}>
            <h3 className="text-2xl">{plan.name}</h3>
            <p className="min-h-7 text-ink-soft">{plan.popular && "Most popular"}</p>
            <p className="mt-2 font-display text-3xl text-violet">{formatLkr(plan.price)}</p>
            <dl className="mt-4 grid flex-1 content-start gap-3 border-t border-line pt-4">
              {rows(plan).map(([term, detail]) => (
                <div key={term}>
                  <dt className="text-ink-soft">{term}</dt>
                  <dd className="font-medium">{detail}</dd>
                </div>
              ))}
            </dl>
            {/* A customized plan starts with a talk about the idea, so it has no "Start free". */}
            {plan.customDesign ? (
              <div className="mt-4 grid gap-3 border-t border-line pt-4">
                <p>This is a customized service. Tell us your idea, and we will contact you soon.</p>
                <Button className="px-3" aria-label={`Tell us your idea for ${plan.name}`} onClick={() => setIdea(plan.id)}>Tell us your idea</Button>
              </div>
            ) : (
              <ButtonLink href={`/sign-up?plan=${plan.id}`} className="mt-5 px-3" aria-label={`Start with ${plan.name}`}>Start free</ButtonLink>
            )}
          </li>
        ))}
      </Rail>
      {idea && <DesignRequestSheet planId={idea} onClose={() => setIdea(null)} />}
      <p className="mt-5 text-ink-soft">
        One payment, with no yearly or renewal fees.
        {PRICES_PROVISIONAL && " Prices are still to be confirmed."}
      </p>
    </div>
  );
}
