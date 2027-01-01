import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import tulips from "@/components/site/flowers/bouquet.webp";
import { Cutout } from "@/components/site/scene";
import { templates } from "@/generated/templates";
import { DESIGN_CHOICES } from "@/lib/design-choices";

export const metadata: Metadata = { title: "Designs", description: "Wedding, homecoming, birthday, corporate and baby shower invitation designs." };

/** Asks first. Each answer leads to its own designs. */
export default function DesignsPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="page-width grid gap-6 py-8 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
        <div>
          <h1 className="max-w-[9ch] text-[clamp(2.75rem,6vw,5rem)] leading-none max-lg:max-w-none">What are you looking for?</h1>
          <p className="mt-3 md:mt-5 md:text-lg">Tap one to see its designs.</p>
        </div>
        <ul aria-label="Kinds of events" className="border-t border-ink/25">
          {DESIGN_CHOICES.map(({ slug, name, pictures }) => (
            <li key={slug} className="border-b border-ink/25">
              <Link href={`/designs/${slug}`} className="group relative flex h-[4.2rem] items-center overflow-hidden md:h-24">
                <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-(--butter) transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
                <span className="relative font-display text-[2rem] tracking-tight transition-transform duration-500 group-hover:translate-x-4 md:text-5xl motion-reduce:transition-none">{name}</span>
                {/* The tops of the designs look out of the line. */}
                <span aria-hidden="true" className="absolute top-3 right-2 flex transition-transform duration-500 group-hover:-translate-y-1.5 motion-reduce:transition-none md:right-6">
                  {pictures.map((id, i) => <Image key={id} src={templates.find((design) => design.id === id)!.thumbnail} alt="" width={720} height={1520} sizes="96px" className={`h-auto w-16 rounded-t-lg! shadow-[0_6px_18px_-4px_rgb(60_54_18/0.5)] md:w-22 ${i ? "-ml-5" : ""} ${i % 2 ? "translate-y-2 rotate-6" : "-rotate-4"}`} />)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="hidden lg:block"><Cutout photo={tulips} className="-bottom-24 left-[9%] w-[15rem]" sizes="15rem" /></div>
    </div>
  );
}
