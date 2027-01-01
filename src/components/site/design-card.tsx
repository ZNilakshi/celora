import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { DesignRequestButton } from "@/components/site/design-request";
import white from "@/components/site/flowers/cream.webp";
import { createHref } from "@/components/site/phone-preview";
import { Cutout } from "@/components/site/scene";
import { ButtonLink } from "@/components/ui/button";
import type { DesignLook } from "@/lib/design-choices";
import type { EventType } from "@/lib/invitation";
import type { TemplateEntry } from "@/lib/templates";

const SIZES = "(min-width: 1024px) 190px, (min-width: 640px) 26vw, 36vw";

const Eye = () => <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0 fill-none stroke-current stroke-[1.5]"><path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" /><circle cx="12" cy="12" r="3" /></svg>;

/** A small phone. Its corners follow its width. */
export function Phone({ design, className }: { design: TemplateEntry; className: string }) {
  return (
    <span className={`@container absolute block ${className}`}>
      <span className="relative block rounded-[13cqw] bg-[#1f2018] p-[3cqw] shadow-[0_1.25rem_1.75rem_-0.75rem_rgb(60_54_18/0.55)]">
        <Image src={design.thumbnail} alt="" width={720} height={1520} sizes={SIZES} style={{ backgroundColor: design.colours.background }} className="aspect-9/19 w-full rounded-[10.5cqw]! object-cover object-top" />
        <span className="absolute top-[6cqw] left-1/2 h-[5.5cqw] w-[26cqw] -translate-x-1/2 rounded-full bg-[#1f2018]" />
      </span>
    </span>
  );
}

/** An open computer. */
export function Laptop({ design, className }: { design: TemplateEntry; className: string }) {
  return (
    <span className={`absolute block ${className}`}>
      <span className="block rounded-t-[0.7rem] bg-[#1f2018] p-[0.3rem] pb-[0.45rem]">{design.wide && <Image src={design.wide} alt="" width={1280} height={800} sizes="(min-width: 1024px) 300px, 45vw" className="h-auto w-full rounded-[0.45rem]!" />}</span>
      <span className="relative -left-[7%] block h-2 w-[114%] rounded-b-xl bg-[#b4bec0] shadow-[0_1rem_1.25rem_-0.25rem_rgb(40_48_52/0.35)] md:h-2.5" />
    </span>
  );
}

/** A page from further down the invitation. It slides up a little when the card is pointed at. */
const Inside = ({ design, className }: { design: TemplateEntry; className: string }) => design.inside && (
  <span className={`absolute block overflow-hidden rounded-[0.6rem] shadow-[0_0.75rem_1.5rem_-0.5rem_rgb(60_54_18/0.4)] transition-transform duration-500 ease-out group-hover:-translate-y-2 motion-reduce:transition-none ${className}`}>
    <Image src={design.inside} alt="" width={720} height={1520} sizes={SIZES} className="h-auto w-full rounded-none!" />
  </span>
);

/** What stands in a card. Every kind of event has its own arrangement. */
const SCENES: Record<DesignLook, (design: TemplateEntry, i: number) => ReactNode> = {
  // The phone, with a page behind it.
  wedding: (design) => <><Inside design={design} className="top-[8%] right-[9%] w-[41%]" /><Phone design={design} className="bottom-[7%] left-[9%] w-[46%]" /></>,
  // Large, and rising from the lower edge like the evening moon.
  homecoming: (design) => <><span className="absolute top-[9%] left-1/2 block aspect-square w-[84%] -translate-x-1/2 rounded-full bg-[#dce2ea]" /><Phone design={design} className="top-[13%] left-1/2 w-[61%] -translate-x-1/2 transition-transform duration-500 ease-out group-hover:-translate-y-2 motion-reduce:transition-none" /></>,
  both: () => null, // see PairCard
  // Happy and not straight.
  birthday: (design, i) => <><Inside design={design} className={`top-[11%] w-[43%] ${i % 2 ? "left-[9%] -rotate-7" : "right-[9%] rotate-7"}`} /><Phone design={design} className={`top-[13%] w-[47%] ${i % 2 ? "right-[9%] rotate-6" : "left-[9%] -rotate-6"}`} /></>,
  // On a computer, with the phone beside it.
  corporate: (design) => (
    <>
      <Laptop design={design} className="top-[17%] left-[8%] w-[84%]" />
      <Phone design={design} className="right-[7%] bottom-[7%] w-[29%]" />
    </>
  ),
  // In a soft round cloud.
  "baby-shower": (design) => <><span className="absolute inset-x-[1%] top-[10%] block aspect-square rounded-full bg-(--ground)" /><Inside design={design} className="top-[18%] right-[13%] w-[36%] rounded-[1.1rem]" /><Phone design={design} className="top-[10%] left-[14%] w-[43%]" /></>,
  all: (design) => <><Inside design={design} className="top-[8%] right-[9%] w-[41%]" /><Phone design={design} className="bottom-[7%] left-[9%] w-[46%]" /></>,
};
const mixed = (colour: string) => `color-mix(in srgb, ${colour} 40%, white)`;
/** White and quiet, so that the designs bring the colour. */
const stage = "group relative block aspect-4/5 w-full overflow-hidden rounded-lg bg-[#fdfdfc] text-left";

/** One design: a picture to tap, its name, and a button to start with it. */
export function DesignCard({ design, event, look, i, onPreview }: { design: TemplateEntry; event: EventType; look: DesignLook; /** Its place in the row. */ i: number; onPreview: () => void }) {
  return (
    <li className="flex flex-col">
      <button type="button" aria-label={`Preview ${design.name}`} onClick={onPreview} style={{ "--ground": mixed(design.colours.background) } as CSSProperties} className={stage}>{SCENES[look](design, i)}<span className={`absolute grid size-9 place-items-center rounded-full bg-[#eef1ee] text-violet-deep ${look === "corporate" ? "top-2 left-2" : "right-2 bottom-2 md:right-3 md:bottom-3"}`}><Eye /></span></button>
      <h3 className="mt-4 text-[1.4rem] md:text-[1.7rem]">{design.name}</h3>
      <p className="mt-1.5 mb-4 flex-1 leading-snug text-ink-soft max-sm:hidden">{design.description}</p>
      <ButtonLink variant="secondary" className="w-full px-3 max-sm:mt-3" href={createHref(design.id, event)} aria-label={`Create with ${design.name}`}>Create</ButtonLink>
    </li>
  );
}

/** The last place in a short row: a design that we make for the customer. */
export function OwnDesignCard() {
  return (
    <li className="flex flex-col">
      <div aria-hidden="true" className="relative aspect-4/5 w-full overflow-hidden rounded-lg bg-(--tint)"><Cutout photo={white} sizes="(min-width: 1024px) 240px, 36vw" className="top-[12%] left-[14%] w-[72%]" /></div>
      <h3 className="mt-4 text-[1.4rem] md:text-[1.7rem]">Your own design</h3>
      <p className="mt-1.5 mb-4 flex-1 leading-snug text-ink-soft max-sm:hidden">Tell us your idea, and we make a design only for you.</p>
      <div className="grid *:px-3 max-sm:mt-3"><DesignRequestButton /></div>
    </li>
  );
}

const pick = "flex min-h-11 w-full items-center justify-between gap-2 text-left leading-tight underline-offset-4 hover:underline";

/** A wedding design and a homecoming design together. Each can be opened. */
export function PairCard({ wedding, homecoming, onPreview }: { wedding: TemplateEntry; homecoming: TemplateEntry; onPreview: (design: TemplateEntry, event: EventType) => void }) {
  return (
    <li className="flex flex-col">
      <div aria-hidden="true" className={stage}>
        <Phone design={wedding} className="top-[7%] left-[5%] w-[43.500%]" /><Phone design={homecoming} className="right-[5%] bottom-[7%] w-[43.500%]" />
      </div>
      <h3 className="sr-only">{wedding.name} and {homecoming.name}</h3>
      <div className="mt-3 mb-4 flex-1 divide-y divide-ink/15">
        {([["Wedding", wedding, "wedding"], ["Homecoming", homecoming, "homecoming"]] as const).map(([label, design, event]) => (
          <button key={event} type="button" aria-label={`Preview ${design.name} for the ${event}`} onClick={() => onPreview(design, event)} className={`${pick} py-2`}>
            <span><span className="block text-sm text-ink-soft">{label}</span><span className="font-display text-xl">{design.name}</span></span><Eye />
          </button>
        ))}
      </div>
      <ButtonLink variant="secondary" className="w-full px-3" href={createHref(wedding.id)} aria-label={`Start with ${wedding.name}`}>Start</ButtonLink>
    </li>
  );
}
