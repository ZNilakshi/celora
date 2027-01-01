import type { Metadata } from "next";
import Link from "next/link";
import { DesignPage } from "@/components/site/design-hero";
import { Laptop, PhoneView } from "@/components/site/devices";
import { Arrow } from "@/components/ui/arrow";
import { ButtonLink } from "@/components/ui/button";
import { ALBUM_PACKAGES, formatLkr } from "@/config/plans";
import { ALBUM_SAMPLES, albumPage } from "@/lib/albums";

export const metadata: Metadata = { title: "Photo websites", description: "Your wedding, pre-shoot, newborn or pregnancy photos on a website of their own, made in your theme." };

const steps = [["Look at the examples", "They show what is possible. You do not have to choose one."], ["Tell us your theme", "Make your account, or sign in, and send your request."], ["Follow it on your dashboard", "We contact you and make it. You add your photos and write to us in one place."]];

export default function AlbumsPage() {
  return (
    <>
      <DesignPage look="albums" name="Photos" title="A website for your photos" text="These are examples, not templates. We make each website in your own theme.">
        <ul aria-label="Photo websites" className="grid gap-x-6 gap-y-10 text-violet-deep md:grid-cols-2 lg:gap-x-8 lg:gap-y-16">
          {ALBUM_SAMPLES.map(({ slug, name, description, priced, tint }, i) => (
            <li key={slug}>
              <Link href={`/albums/${slug}`} className="group block">
                <span aria-hidden="true" style={{ backgroundColor: tint }} className="relative block aspect-4/3 overflow-hidden rounded-lg">
                  <span className="absolute inset-0 block transition-transform duration-700 ease-out group-hover:-translate-y-2 motion-reduce:transition-none">
                    <Laptop src={albumPage(slug, 0)} sizes="(min-width: 768px) 38vw, 75vw" className={`top-[15%] w-[74%] ${i % 2 ? "right-[9%]" : "left-[9%]"}`} />
                    <PhoneView src={albumPage(slug, 1, "phone")} sizes="(min-width: 768px) 11vw, 22vw" className={`bottom-[7%] w-[20%] ${i % 2 ? "left-[6%]" : "right-[6%]"}`} />
                  </span>
                  <Arrow className={`absolute top-3 size-10 md:top-5 md:size-13 ${i % 2 ? "left-3 md:left-5" : "right-3 md:right-5"}`} />
                </span>
                <span className="mt-4 flex items-start justify-between gap-4">
                  <span>
                    <h2 className="text-[1.8rem] underline-offset-4 group-hover:underline group-hover:decoration-1 md:text-4xl">{name}</h2>
                    <span className="mt-2 block max-w-[42ch] text-ink-soft">{description}</span>
                  </span>
                  <span className="mt-1.5 shrink-0 rounded-full border border-violet-deep/35 px-3.5 py-1 text-sm font-semibold whitespace-nowrap">{priced ? `From ${formatLkr(ALBUM_PACKAGES[0].price)}` : "Ask for the price"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <section className="mt-16 border-t border-violet-deep/30 pt-8 text-violet-deep md:mt-24 md:pt-12">
          <h2 className="text-3xl md:text-5xl">How it works</h2>
          <ol className="mt-8 grid gap-8 md:mt-12 md:grid-cols-3 md:gap-10">
            {steps.map(([title, text], i) => (
              <li key={title} className="grid grid-cols-[3.5rem_1fr] md:block">
                <span aria-hidden="true" className="font-display text-6xl leading-[0.85] text-violet md:text-8xl">{i + 1}</span>
                <div className="md:mt-6"><h3 className="text-2xl">{title}</h3><p className="mt-1.5 max-w-[36ch] text-ink-soft">{text}</p></div>
              </li>
            ))}
          </ol>
        </section>
      </DesignPage>

      <section className="bg-(--dew) text-violet-deep">
        <div className="page-width grid gap-10 py-14 md:py-24 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div>
            <h2 className="text-4xl md:text-6xl">Wedding album prices</h2>
            <p className="mt-4 max-w-[44ch] md:text-lg">Each website has extra space for more photos, which you look after yourself. For a newborn or pregnancy website, ask us for the price.</p>
          </div>
          <div>
            <dl className="grid grid-cols-2 gap-3 md:gap-5">
              {ALBUM_PACKAGES.map((album) => (
                <div key={album.id} className="flex flex-col justify-between gap-8 rounded-lg bg-[#fdfdfc] p-5 md:gap-16 md:p-8">
                  <dt><span className="block font-display text-5xl leading-none md:text-7xl">{album.photos}</span> photos</dt>
                  <dd className="font-display text-[1.6rem] leading-none whitespace-nowrap md:text-4xl">{formatLkr(album.price)}</dd>
                </div>
              ))}
            </dl>
            <ButtonLink href="/albums/request" className="mt-5 w-full md:min-h-14 md:text-lg">Ask for a photo website</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
