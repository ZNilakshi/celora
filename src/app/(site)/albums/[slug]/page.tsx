import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumPreview } from "@/components/albums/album-preview";
import { ButtonLink } from "@/components/ui/button";
import { ALBUM_PACKAGES, formatLkr } from "@/config/plans";
import { ALBUM_SAMPLES, ALBUM_SLUGS, albumPage } from "@/lib/albums";

export const generateStaticParams = () => ALBUM_SLUGS.map((slug) => ({ slug }));

const find = (slug: string) => ALBUM_SAMPLES.findIndex((sample) => sample.slug === slug);

export async function generateMetadata({ params }: PageProps<"/albums/[slug]">): Promise<Metadata> {
  const sample = ALBUM_SAMPLES[find((await params).slug)];
  return sample ? { title: `${sample.name} photo website`, description: sample.description } : { title: "Not found" };
}

const sheet = "overflow-hidden shadow-[0_18px_36px_-14px_rgb(60_54_18/0.5)]";

/** One photo website example, page by page. */
export default async function AlbumPage({ params }: PageProps<"/albums/[slug]">) {
  const at = find((await params).slug);
  if (at < 0) notFound();
  const sample = ALBUM_SAMPLES[at], next = ALBUM_SAMPLES[(at + 1) % ALBUM_SAMPLES.length];
  const { slug, name, description, priced, pages } = sample;
  return (
    <>
      <section className="grid overflow-hidden bg-(--butter) lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="grid content-center justify-items-start gap-5 px-5 py-12 md:px-10 md:py-20 lg:pl-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))]">
          <h1 className="text-5xl md:text-7xl">{name}</h1>
          <p className="max-w-[38ch] text-lg">{description}</p>
          <p className="font-semibold">{priced ? `From ${formatLkr(ALBUM_PACKAGES[0].price)}` : "Ask us for the price"}</p>
          <div className="flex flex-wrap gap-3"><ButtonLink href={`/albums/request?kind=${slug}`}>Ask for this website</ButtonLink><AlbumPreview sample={sample} /></div>
        </div>
        {/* The pages lie on a table, a little turned. */}
        <div aria-hidden="true" className="relative h-[22rem] overflow-hidden bg-(--dew) md:h-[32rem] lg:h-[40rem]">
          <div className="absolute top-1/2 left-1/2 grid w-[150%] -translate-1/2 -rotate-[18deg] grid-cols-3 gap-4 md:gap-7">
            {[[2, 3, 1], [1, 0, 2], [3, 2, 0]].map((column, c) => (
              <div key={c} className={`grid content-start gap-4 md:gap-7 ${c === 1 ? "" : "translate-y-[12%]"}`}>
                {column.map((n) => <div key={n} className={`${sheet} ${c === 1 && n === 0 ? "z-10 scale-108" : ""}`}><Image src={albumPage(slug, n)} alt="" width={1280} height={800} sizes="(min-width: 1024px) 30vw, 50vw" className="w-full rounded-none!" /></div>)}
              </div>
            ))}
          </div>
        </div>
      </section>

      <ol aria-label="Page by page" className="page-width grid gap-20 overflow-x-clip py-16 md:gap-32 md:py-28">
        {pages.map((page, n) => (
          <li key={page} className={`glide relative md:w-[84%] ${n % 2 ? "md:ml-auto" : ""}`}>
            <div aria-hidden="true" className={`absolute -inset-y-6 w-[62%] md:-inset-y-10 ${n % 2 ? "-right-5 bg-(--dew)" : "-left-5 bg-(--cream)"}`} />
            <div className={`relative ${sheet}`}><Image src={albumPage(slug, n)} alt={`${page}, on a computer`} width={1280} height={800} sizes="(min-width: 768px) 60rem, 92vw" className="w-full rounded-none!" /></div>
            <div className={`absolute -bottom-10 w-[23%] max-w-44 overflow-hidden md:-bottom-16 ${sheet} ${n % 2 ? "left-3 md:-left-12" : "right-3 md:-right-12"}`}><Image src={albumPage(slug, n, "phone")} alt={`${page}, on a phone`} width={585} height={1170} sizes="(min-width: 768px) 11rem, 23vw" className="w-full rounded-none!" /></div>
            <h2 className={`relative mt-4 w-[70%] text-2xl md:text-4xl ${n % 2 ? "ml-auto text-right" : ""}`}>{page}</h2>
          </li>
        ))}
      </ol>

      <Link href={`/albums/${next.slug}`} className="group block overflow-hidden bg-(--sun)">
        <span className="page-width flex items-center gap-6 py-12 md:py-16">
          <span className="min-w-0 flex-1"><span className="block text-lg">Turn the page</span><span className="mt-1 block font-display text-4xl leading-tight text-balance md:text-6xl">{next.name}</span></span>
          <span aria-hidden="true" className={`w-[38%] shrink-0 rotate-6 transition-transform duration-500 group-hover:-translate-x-4 group-hover:rotate-2 md:-my-6 ${sheet}`}><Image src={albumPage(next.slug, 0)} alt="" width={1280} height={800} sizes="38vw" className="w-full rounded-none!" /></span>
        </span>
      </Link>
    </>
  );
}
