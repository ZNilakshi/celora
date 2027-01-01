import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { LOOKS } from "@/components/site/design-hero";
import { Laptop, PhoneView } from "@/components/site/devices";
import yellow from "@/components/site/flowers/red.webp";
import { Cutout } from "@/components/site/scene";
import { Arrow } from "@/components/ui/arrow";
import { templates } from "@/generated/templates";
import { DESIGN_CHOICES, PAIRS, type DesignLook } from "@/lib/design-choices";

export const metadata: Metadata = { title: "Designs", description: "Wedding, homecoming, birthday, corporate and baby shower invitation designs." };

const design = (id: string) => templates.find((one) => one.id === id)!;
const phone = (id: string, className: string) => <PhoneView src={design(id).thumbnail} ground={design(id).colours.background} className={className} sizes="(min-width: 1024px) 15rem, 30vw" />;
const middle = "top-[36%] left-1/2 w-[50%] -translate-x-1/2";

/** The designs that rise from the lower edge of each tile. */
const PICTURES: Record<DesignLook, ReactNode> = {
  wedding: <>{phone("wedding/gokkola", "top-[46%] left-[38%] w-[19%] lg:top-[43%] lg:left-[4%] lg:w-[29%]")}{phone("wedding/beeralu", "top-[38%] left-[80%] w-[19%] lg:top-[43%] lg:left-[67%] lg:w-[29%]")}{phone("wedding/araliya", "top-[14%] left-[58%] w-[21%] lg:top-[26%] lg:left-[32%] lg:w-[36%]")}</>,
  homecoming: phone("wedding/midnight", middle),
  both: <>{phone("wedding/tulip-garden", "top-[48%] left-[9%] w-[39%]")}{phone("wedding/tulip-night", "top-[36%] right-[9%] w-[39%]")}</>,
  birthday: phone("birthday/monara", `${middle} rotate-5`),
  corporate: <><Laptop src={design("corporate/meridian").wide} className="top-[40%] left-[9%] w-[74%]" />{phone("corporate/meridian", "top-[57%] right-[7%] w-[25%]")}</>,
  "baby-shower": <><span className="absolute top-[30%] left-1/2 block aspect-square w-[92%] -translate-x-1/2 rounded-full bg-white/60 lg:top-[12%] lg:left-[68%] lg:w-[58%]" />{phone("baby-shower/sihina", "top-[36%] left-1/2 w-[50%] -translate-x-1/2 lg:top-[22%] lg:left-[46%] lg:w-[21%] lg:translate-x-0")}<span className="max-lg:hidden">{phone("baby-shower/kedella", "top-[38%] left-[70%] w-[21%]")}</span></>,
  all: <>{phone("birthday/sarungal", "top-[50%] left-[5%] w-[36%] -rotate-6 lg:top-[44%] lg:left-[35%] lg:w-[16%] lg:rotate-0")}{phone("baby-shower/punchi-ali", "top-[50%] right-[5%] w-[36%] rotate-6 lg:top-[24%] lg:right-auto lg:left-[67%] lg:w-[16%] lg:rotate-0")}{phone("wedding/nelum", "top-[37%] left-[29%] w-[42%] lg:top-[28%] lg:left-[51%] lg:w-[16%]")}<span className="max-lg:hidden">{phone("wedding/poruwa-gold", "top-[46%] left-[83%] w-[16%]")}</span></>,
};
const WIDE: Partial<Record<DesignLook, string>> = { wedding: "col-span-2 lg:row-span-2", "baby-shower": "lg:col-span-2", all: "lg:col-span-2" };
/** One dark tile and one yellow tile. The others have the colour of their page. */
const GROUNDS: Partial<Record<DesignLook, string>> = { wedding: "#2c3716", all: "#f9e391" };

/** Asks first. Each answer is a tile, and leads to its own designs. */
export default function DesignsPage() {
  return (
    <div className="wide-page relative isolate overflow-hidden text-violet-deep">
      <Cutout photo={yellow} sizes="(min-width: 768px) 17rem, 32vw" className="top-1 -right-[9%] -z-10 w-[32%] max-w-[17rem] md:top-1 md:right-[3%]" />
      <div className="page-width pt-4 pb-16 md:pt-10 md:pb-28">
        <h1 className="text-[clamp(2.9rem,8vw,7.5rem)] leading-[0.95]!">
          <span className="block">What are you</span>{" "}
          <span className="bg-[linear-gradient(var(--sun),var(--sun))] bg-size-[100%_0.2em] bg-position-[0_88%] bg-no-repeat">looking for?</span>
        </h1>
        <p className="mt-4 md:mt-7 md:text-xl">Tap one to see its designs.</p>
        <ul aria-label="Kinds of events" className="mt-7 grid auto-rows-[15rem] grid-cols-2 gap-3 sm:auto-rows-[20rem] md:mt-12 md:gap-5 lg:auto-rows-[min(20rem,25vw)] lg:grid-cols-4">
          {DESIGN_CHOICES.map(({ slug, name, groups }) => {
            const count = slug === "both" ? PAIRS.length : templates.filter(({ category }) => groups.includes(category)).length;
            return (
              <li key={slug} className={WIDE[slug]}>
                <Link href={`/designs/${slug}`} style={{ backgroundColor: GROUNDS[slug] ?? LOOKS[slug].tint }} className={`group relative block h-full overflow-hidden rounded-3xl ${slug === "wedding" ? "text-ivory" : ""}`}>
                  <span aria-hidden="true" className="absolute inset-0 block transition-transform duration-500 ease-out group-hover:-translate-y-3 motion-reduce:transition-none">{PICTURES[slug]}</span>
                  <span className="relative block p-4 md:p-6 md:pr-20">
                    <span className={`block font-display leading-none tracking-tight ${slug === "wedding" ? "text-[2.6rem] md:text-7xl" : "text-[1.5rem] md:text-4xl"}`}>{name}</span>
                    <span className="mt-1.5 block text-sm opacity-80 md:mt-2 md:text-base">{count} {slug === "both" ? "pairs" : "designs"}</span>
                  </span>
                  <Arrow tone={slug === "all" ? "white" : "sun"} className={`absolute right-3 size-9 md:top-5 md:right-5 ${slug === "wedding" ? "top-3 md:size-16" : "max-md:bottom-3 md:size-12"}`} />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
