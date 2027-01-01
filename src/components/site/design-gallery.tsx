"use client";

import Link from "next/link";
import { useState } from "react";
import { DesignCard, OwnDesignCard, PairCard } from "@/components/site/design-card";
import { PhonePreview } from "@/components/site/phone-preview";
import { CUSTOM_DESIGN_PLANS } from "@/config/plans";
import { EVENING_FIRST, PAIRS, type DesignLook } from "@/lib/design-choices";
import type { EventType } from "@/lib/invitation";
import { CATEGORY_LABELS, type TemplateCategory, type TemplateEntry } from "@/lib/templates";

const grid = "grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:gap-x-6 md:gap-y-14 lg:grid-cols-4";

/** The designs of one page, four in a row on a computer and two on a phone. They never move by themselves. */
export function DesignGallery({ look, title, designs }: { look: DesignLook; title: string; /** In the order of their groups. */ designs: TemplateEntry[] }) {
  const [preview, setPreview] = useState<{ design: TemplateEntry; event: EventType } | null>(null);
  const [group, setGroup] = useState<TemplateCategory | null>(null);
  const groups = [...new Set(designs.map(({ category }) => category))];
  const eventOf = (design: TemplateEntry): EventType => (look === "homecoming" ? "homecoming" : design.category);
  const place = ({ slug }: TemplateEntry) => (EVENING_FIRST.includes(slug) ? EVENING_FIRST.indexOf(slug) : EVENING_FIRST.length);
  const shown = look === "homecoming" ? designs.toSorted((a, b) => place(a) - place(b)) : designs.filter(({ category }) => !group || category === group);
  const find = (slug: string) => designs.find((design) => design.slug === slug)!;

  return (
    <section aria-label={title}>
      <h2 className="sr-only">{look === "both" ? "Pairs" : "Designs"}</h2>
      {groups.length > 1 && (
        <div role="group" aria-label="Kind of event" className="mb-8 flex flex-wrap gap-2 md:mb-12 md:gap-3">
          {[null, ...groups].map((one) => (
            <button key={one ?? "all"} type="button" aria-pressed={group === one} onClick={() => setGroup(one)} className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 font-semibold transition-colors md:min-h-13 md:px-7 md:text-lg ${group === one ? "bg-violet-deep text-ivory" : "bg-white text-violet-deep hover:bg-mist"}`}>
              {one ? CATEGORY_LABELS[one] : "All"} <span className="font-normal tabular-nums opacity-75">{one ? designs.filter(({ category }) => category === one).length : designs.length}</span>
            </button>
          ))}
        </div>
      )}
      {look === "both" ? (
        <>
          <ul className={grid}>{PAIRS.map(([wedding, homecoming]) => <PairCard key={wedding} wedding={find(wedding)} homecoming={find(homecoming)} onPreview={(design, event) => setPreview({ design, event })} />)}</ul>
          <p className="mt-12 text-lg md:mt-16">Or choose each one yourself: <Link href="/designs/wedding" className="inline-flex min-h-11 items-center font-semibold text-violet underline underline-offset-4">all wedding designs</Link> and <Link href="/designs/homecoming" className="inline-flex min-h-11 items-center font-semibold text-violet underline underline-offset-4">all homecoming designs</Link>.</p>
        </>
      ) : (
        <ul className={grid}>{shown.map((design, i) => <DesignCard key={design.id} design={design} event={eventOf(design)} look={look} i={i} onPreview={() => setPreview({ design, event: eventOf(design) })} />)}{designs.length < 4 && <OwnDesignCard planId={CUSTOM_DESIGN_PLANS.find((plan) => plan.group === look && !plan.retired)?.id} />}</ul>
      )}
      <PhonePreview template={preview?.design ?? null} event={preview?.event} onClose={() => setPreview(null)} />
    </section>
  );
}
