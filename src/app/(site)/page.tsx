import Link from "next/link";
import { AlbumDecks } from "@/components/albums/album-decks";
import { Features } from "@/components/site/features";
import { Moments } from "@/components/site/moments";
import dancing from "@/components/site/couple/dancing-cut.webp";
import walking from "@/components/site/couple/walking-cut.webp";
import pink from "@/components/site/flowers/pink.webp";
import { PosterHead } from "@/components/site/poster-head";
import { Steps } from "@/components/site/steps";
import { Story } from "@/components/site/story";
import { formatLkr, plansFor } from "@/config/plans";
import { site } from "@/config/site";
import { whatsappLink } from "@/lib/whatsapp";

export default function LandingPage() {
  return (
    <>
      <Story />

      <section id="features" className="bg-ivory">
        <h2 className="px-5 pt-14 text-center text-4xl text-balance lg:sr-only">Everything for the day, in one place</h2>
        <Features />
      </section>

      <Moments />

      <section id="photo-websites" className="overflow-x-clip bg-(--dew)">
        <div className="page-width py-14 md:py-28">
          <PosterHead word="Photos" title="A website for your photos" people picture={dancing} place="top-[34%] -right-[4%] w-[min(50vw,25rem)] md:top-[4%] md:right-[3%]">Weddings, pre-shoots, newborn babies and pregnancy shoots. These are examples: we make yours in your own theme.</PosterHead>
          <p className="-mt-6 mb-8 text-sm md:-mt-10">Photos of the couples by <a href="https://www.letsmarrystudio.com" rel="noopener" target="_blank" className="font-semibold underline underline-offset-4">Let&apos;s Marry Studio</a>.</p>
          <AlbumDecks />
        </div>
      </section>

      <section className="relative overflow-hidden bg-(--cream)">
        <div className="page-width py-14 md:py-28">
          <PosterHead word="4 steps" title="How it works" picture={pink} place="top-[4%] right-[1%] w-[min(40vw,23rem)] md:top-0 md:right-[6%] md:w-[19rem]" />
          <Steps />
        </div>
      </section>

      <section id="plans" className="scroll-mt-16 overflow-x-clip md:scroll-mt-28">
        <div className="page-width py-14 md:py-28">
          <PosterHead word="Plans" title="Pay once, when you are ready" people picture={walking} place="top-[48%] -right-[3%] w-[min(50vw,29rem)] md:top-[8%] md:right-[2%]">Setting up is free. There are no yearly or renewal fees.</PosterHead>
          <Link href="/plans" className="group relative block border-y-2 border-ink py-6 md:border-0 md:bg-(--butter) md:px-12 md:py-14">
            <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-(--butter) transition-transform duration-500 md:bg-(--sun) ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
            <span className="relative flex items-end justify-between gap-4 transition-transform duration-500 group-hover:translate-x-3 motion-reduce:transition-none">
              <span>
                <span className="block md:text-xl">Wedding invitations from</span>{" "}
                <span className="mt-2 block font-display text-[clamp(3.75rem,10vw,10rem)] leading-none tracking-tight whitespace-nowrap"><span className="bg-[linear-gradient(var(--sun),var(--sun))] bg-size-[100%_0.26em] bg-position-[0_86%] bg-no-repeat md:bg-none">{formatLkr(Math.min(...plansFor("wedding").map((plan) => plan.price)))}</span></span>{" "}
                <span className="mt-4 block font-semibold md:hidden">Compare all plans</span>
              </span>
              <span className="hidden flex-1 text-right font-display text-[clamp(1.75rem,3vw,3rem)] leading-none tracking-tight md:block">Compare all plans</span>
              <svg aria-hidden="true" viewBox="0 0 64 24" className="mb-1 w-14 shrink-0 fill-none stroke-current stroke-[1.5] transition-transform duration-500 group-hover:-translate-x-5 md:w-24 md:stroke-1 lg:w-36"><path d="M1 12h61M52 2l10 10-10 10" /></svg>
            </span>
          </Link>
          <div className="mt-6 empty:hidden">
            {site.whatsappNumber && (
              <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={whatsappLink("Hello Celora, I have a question about plans.", site.whatsappNumber)}>Ask us on WhatsApp</a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
