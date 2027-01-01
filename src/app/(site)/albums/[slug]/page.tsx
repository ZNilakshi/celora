import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumPreview } from "@/components/albums/album-preview";
import { BackLink } from "@/components/site/back-link";
import { Laptop, PhoneView } from "@/components/site/devices";
import { Arrow } from "@/components/ui/arrow";
import { ButtonLink } from "@/components/ui/button";
import { ALBUM_PACKAGES, formatLkr } from "@/config/plans";
import { ALBUM_SAMPLES, ALBUM_SLUGS, albumPage } from "@/lib/albums";

export const generateStaticParams = () => ALBUM_SLUGS.map((slug) => ({ slug }));

const find = (slug: string) => ALBUM_SAMPLES.findIndex((sample) => sample.slug === slug);

export async function generateMetadata({ params }: PageProps<"/albums/[slug]">): Promise<Metadata> {
  const sample = ALBUM_SAMPLES[find((await params).slug)];
  return sample ? { title: `${sample.name} photo website`, description: sample.description } : { title: "Not found" };
}

/** One photo website example, page by page. Each has the quiet colour of its own website. */
export default async function AlbumPage({ params }: PageProps<"/albums/[slug]">) {
  const at = find((await params).slug);
  if (at < 0) notFound();
  const sample = ALBUM_SAMPLES[at], next = ALBUM_SAMPLES[(at + 1) % ALBUM_SAMPLES.length];
  const { slug, name, description, priced, pages, tint } = sample;
  return (
    <div className="wide-page text-violet-deep">
      <section style={{ backgroundColor: tint }} className="under-bar overflow-hidden pt-(--bar)">
        <div className="page-width grid items-center gap-10 pt-4 pb-12 md:pb-20 lg:min-h-[min(46rem,calc(100svh-var(--bar)))] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-16">
          <div className="grid justify-items-start gap-5">
            <BackLink href="/albums">All photo websites</BackLink>
            <h1 className="text-[clamp(3.25rem,6.6vw,6.5rem)] leading-[0.95]! text-balance">{name}</h1>
            <p className="max-w-[36ch] text-lg md:text-xl">{description}</p>
            <p className="font-display text-3xl">{priced ? `From ${formatLkr(ALBUM_PACKAGES[0].price)}` : "Ask us for the price"}</p>
            <div className="flex flex-wrap gap-3"><ButtonLink href={`/albums/request?kind=${slug}`}>Ask for this website</ButtonLink><AlbumPreview sample={sample} /></div>
          </div>
          <div aria-hidden="true" className="relative aspect-5/4 w-full lg:aspect-6/5">
            <Laptop src={albumPage(slug, 0)} sizes="(min-width: 1024px) 50vw, 85vw" className="top-[6%] left-[6%] w-[84%]" />
            <PhoneView src={albumPage(slug, 0, "phone")} sizes="(min-width: 1024px) 14vw, 25vw" className="right-0 bottom-0 w-[25%]" />
          </div>
        </div>
      </section>

      <ol aria-label="Page by page" className="page-width grid gap-16 py-16 md:gap-28 md:py-28">
        {pages.map((page, n) => (
          <li key={page} className={`grid items-center gap-5 md:gap-12 lg:gap-16 ${n % 2 ? "md:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)]" : "md:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)]"}`}>
            <div style={{ backgroundColor: tint }} className={`relative overflow-hidden rounded-lg p-[6%] pb-[13%] ${n % 2 ? "md:order-2" : ""}`}>
              <Image src={albumPage(slug, n)} alt={`${page}, on a computer`} width={1280} height={800} sizes="(min-width: 768px) 60vw, 82vw" className="w-full rounded-md! shadow-[0_18px_36px_-14px_rgb(60_54_18/0.5)]" />
              <Image src={albumPage(slug, n, "phone")} alt={`${page}, on a phone`} width={585} height={1170} sizes="(min-width: 768px) 12vw, 20vw" className={`absolute bottom-[6%] w-[20%] rounded-[0.9rem]! border-[0.25rem] border-[#1f2018] shadow-[0_1rem_1.75rem_-0.5rem_rgb(60_54_18/0.6)] md:rounded-[1.4rem]! md:border-[0.35rem] ${n % 2 ? "left-[3%]" : "right-[3%]"}`} />
            </div>
            <div className="flex items-baseline gap-4 border-t border-violet-deep/30 pt-4 md:block md:pt-6">
              <span aria-hidden="true" className="font-display text-4xl leading-none md:text-7xl">{n + 1}</span>
              <h2 className="text-[1.7rem] md:mt-5 md:text-4xl">{page}</h2>
            </div>
          </li>
        ))}
      </ol>

      <Link href={`/albums/${next.slug}`} style={{ backgroundColor: next.tint }} className="group block overflow-hidden">
        <span className="page-width flex items-center gap-6 py-12 md:py-20">
          <span className="min-w-0 flex-1"><span className="block md:text-xl">Turn the page</span><span className="mt-2 block font-display text-4xl leading-none text-balance underline-offset-8 group-hover:underline group-hover:decoration-1 md:text-7xl">{next.name}</span><Arrow className="mt-5 size-12 md:mt-8 md:size-16" /></span>
          <span aria-hidden="true" className="w-[40%] shrink-0 rotate-3 overflow-hidden rounded-md shadow-[0_18px_36px_-14px_rgb(60_54_18/0.5)] transition-transform duration-500 group-hover:-translate-x-3 group-hover:rotate-0 motion-reduce:transition-none"><Image src={albumPage(next.slug, 0)} alt="" width={1280} height={800} sizes="40vw" className="w-full rounded-none!" /></span>
        </span>
      </Link>
    </div>
  );
}
