import { AlbumGallery } from "@/components/albums/album-gallery";
import { DesignGallery } from "@/components/site/design-gallery";
import { Features } from "@/components/site/features";
import { HeroEnvelope } from "@/components/site/hero-envelope";
import { Wave } from "@/components/site/hero-scene";
import { PlanPicker } from "@/components/site/plan-picker";
import { SectionHead } from "@/components/site/section-head";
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

      <section id="features" className="border-y border-line bg-paper">
        <h2 className="sr-only">Everything for the day, in one place</h2>
        <Features />
      </section>

      <section id="designs" className="scroll-mt-16 md:scroll-mt-28">
        <div className="page-width py-16 md:py-24">
          <SectionHead title="Open a design and try it">Each one is drawn by us. Preview it with sample details, with no account needed.</SectionHead>
          <DesignGallery templates={templates} />
        </div>
      </section>

      <section className="bg-violet text-ivory">
        <Wave flip className="relative -top-0.5 text-ivory" />
        <div className="page-width grid items-center gap-4 pt-10 pb-6 md:grid-cols-2 md:gap-14 md:pt-14">
          <div className="text-center md:text-left">
            <h2 className="text-[clamp(2.25rem,5vw,3.75rem)]">An envelope with their name on it</h2>
            <p className="mx-auto mt-5 max-w-[40ch] text-lg text-ivory/90 md:mx-0">Each guest gets their own link. They tap the envelope, and it opens to your invitation. Write a name and try it.</p>
          </div>
          <HeroEnvelope />
        </div>
        <Wave className="mt-6 text-ivory" />
      </section>

      <section id="photo-websites">
        <div className="page-width py-16 md:py-24">
          <SectionHead title="A website for your photos">Weddings, pre-shoots, newborn babies and pregnancy shoots. These are examples: we make yours in your own theme.</SectionHead>
          <AlbumGallery />
        </div>
      </section>

      <section className="bg-mist rounded-none!">
        <div className="page-width py-16 md:py-24">
          <SectionHead title="How it works" />
          <ol className="grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-violet font-display text-3xl text-ivory">{i + 1}</span>
                <h3 className="mt-4 text-2xl">{title}</h3>
                <p className="mt-2 text-ink-soft">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="plans" className="scroll-mt-16 md:scroll-mt-28">
        <div className="page-width py-16 md:py-24">
          <SectionHead title="Pay once, when you are ready" />
          <PlanPicker />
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
