import type { CSSProperties } from "react";
import { AlbumGallery } from "@/components/albums/album-gallery";
import { DesignGallery } from "@/components/site/design-gallery";
import { Features } from "@/components/site/features";
import { HeroEnvelope } from "@/components/site/hero-envelope";
import dancing from "@/components/site/couple/dancing-cut.webp";
import walking from "@/components/site/couple/walking-cut.webp";
import cream from "@/components/site/flowers/cream.webp";
import pink from "@/components/site/flowers/pink.webp";
import red from "@/components/site/flowers/red.webp";
import { Cutout } from "@/components/site/scene";
import { PlanPicker } from "@/components/site/plan-picker";
import { PosterHead } from "@/components/site/poster-head";
import { Story } from "@/components/site/story";
import { buttonClass, ButtonLink } from "@/components/ui/button";
import { site } from "@/config/site";
import { templates } from "@/generated/templates";
import { whatsappLink } from "@/lib/whatsapp";

const steps = [
  ["Choose a design and add your details", "Names, date and venue are typed once and used everywhere."],
  ["Preview it for free", "See it on your phone exactly as your guests will."],
  ["Pay once by bank transfer", "Upload your receipt and we check it."],
  ["Share the link and collect replies", "Send it on WhatsApp and watch the answers come in."],
];

export default function LandingPage() {
  return (
    <>
      <Story />

      <section id="features" className="bg-ivory">
        <h2 className="px-5 pt-14 text-center text-4xl text-balance lg:sr-only">Everything for the day, in one place</h2>
        <Features />
      </section>

      <section id="designs" className="scroll-mt-16 overflow-x-clip md:scroll-mt-28">
        <div className="page-width py-14 md:py-28">
          <PosterHead word="Designs" title="Open a design and try it" picture={red} block="right-0 h-[62%] w-[34%] bg-(--rose) md:h-[72%] md:w-[30%]" place="top-[4%] right-[1%] w-[min(40vw,23rem)] md:top-0 md:right-[4%]">Each one is drawn by us. Preview it with sample details, with no account needed.</PosterHead>
          <DesignGallery templates={templates} />
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-violet text-ivory">
        <div aria-hidden="true" className="absolute top-0 right-0 -z-10 h-full w-[38%] bg-violet-deep max-md:top-1/2 max-md:h-1/2 max-md:w-full" />
        <div className="page-width relative grid items-center gap-4 py-14 md:grid-cols-2 md:gap-14 md:py-24">
          <div className="glide relative">
            <p aria-hidden="true" className="poster-word text-(--rose)" style={{ "--letters": 6.2 } as CSSProperties}>Open</p>
            <h2 className="relative z-10 mt-6 max-w-[12.5rem] text-[clamp(2.1rem,4vw,3.25rem)] md:max-w-[21rem]">An envelope with their name on it</h2>
            <p className="relative z-10 mt-5 max-w-[40ch] text-lg text-ivory/90 md:max-w-[18rem]">Each guest gets their own link. They tap the envelope, and it opens to your invitation. Write a name and try it.</p>
          </div>
          <HeroEnvelope />
          <Cutout photo={cream} className="top-6 right-0 w-[40vw] md:top-auto md:right-auto md:bottom-0 md:left-[33%] md:w-[min(27vw,21rem)]" />
        </div>
      </section>

      <section id="photo-websites" className="overflow-x-clip bg-(--blush)">
        <div className="page-width py-14 md:py-28">
          <PosterHead word="Photos" title="A website for your photos" people picture={dancing} block="right-0 h-[58%] w-[44%] bg-(--rose) md:h-[74%] md:w-[38%]" place="top-[34%] -right-[4%] w-[min(50vw,25rem)] md:top-[4%] md:right-[3%]">Weddings, pre-shoots, newborn babies and pregnancy shoots. These are examples: we make yours in your own theme.</PosterHead>
          <p className="-mt-6 mb-8 text-sm md:-mt-10">The couple is photographed by <a href="https://www.letsmarrystudio.com" rel="noopener" target="_blank" className="font-semibold underline underline-offset-4">Let&apos;s Marry Studio</a>.</p>
          <AlbumGallery down />
        </div>
      </section>

      <section className="relative overflow-hidden bg-(--rose)">
        <div className="page-width py-14 md:py-28">
          <PosterHead word="4 steps" title="How it works" tone="text-ivory" picture={pink} block="right-0 h-[62%] w-[34%] bg-violet md:h-[72%] md:w-[30%]" place="top-[4%] right-[1%] w-[min(40vw,23rem)] md:top-0 md:right-[4%]" />
          <ol className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([title, text], i) => (
              <li key={title} className="glide flex gap-4 border-t border-violet pt-5 sm:block">
                <span aria-hidden="true" className="w-12 shrink-0 font-display text-6xl leading-none text-violet">{i + 1}</span>
                <div>
                  <h3 className="text-2xl sm:mt-4">{title}</h3>
                  <p className="mt-1.5">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="plans" className="scroll-mt-16 overflow-x-clip md:scroll-mt-28">
        <div className="page-width py-14 md:py-28">
          <PosterHead word="Plans" title="Pay once, when you are ready" people picture={walking} block="right-0 h-[52%] w-[46%] bg-(--blush) md:h-[70%] md:w-[42%]" place="top-[48%] -right-[3%] w-[min(50vw,29rem)] md:top-[8%] md:right-[2%]" />
          <div className="glide"><PlanPicker /></div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/plans" variant="quiet" className="-ml-4">Compare plans and add-ons</ButtonLink>
            {site.whatsappNumber && (
              <a className={buttonClass("secondary")} href={whatsappLink("Hello WedVibe, I have a question about plans.", site.whatsappNumber)}>Ask us on WhatsApp</a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
