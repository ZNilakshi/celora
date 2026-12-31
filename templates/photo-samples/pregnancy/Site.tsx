import { Cover, MorePhotos, OwnPhotos, Photo } from "@/components/albums/photo";
import { arrange, type PhotoSiteProps } from "@/lib/photo-site";
import { words } from "./words";

// Layout and colours. The words, and which photo goes where, are in words.ts.
export default function Site({ photos, sample }: PhotoSiteProps) {
  const { photo, rest } = arrange(photos, words.photos);
  return (
    <main className="bg-[#e3ebdc] text-[#2f4030]">
      <header className="mx-auto grid max-w-6xl md:grid-cols-[3fr_2fr] md:items-end">
        <div className="aspect-[5/6] max-h-[80dvh] w-full overflow-hidden rounded-b-[45%] md:max-h-[86dvh]"><Cover {...photo(0)} /></div>
        <div className="px-6 py-10 md:pb-16"><h1 className="text-[clamp(2.9rem,14vw,4.8rem)] leading-none">{words.heading}</h1><p className="mt-5 max-w-[30ch] text-lg">{words.intro}</p></div>
      </header>
      <section className="mx-auto max-w-4xl px-6 pb-16 md:pt-16">
        <h2 className="sr-only">Month by month</h2>
        <ol className="grid gap-12 md:gap-16">
          {words.months.map(({ when, text }, i) => (
            <li key={when} className="grid items-center gap-5 md:grid-cols-2 md:gap-12">
              <Photo {...photo(i + 1)} className={`aspect-[5/6] ${i % 2 ? "rounded-tl-[6rem] md:order-2" : "rounded-tr-[6rem]"}`} />
              <div><h3 className="text-3xl text-[#94432a]">{when}</h3><p className="mt-2 max-w-[24ch] font-display text-2xl leading-snug">{text}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <MorePhotos photos={rest} />
      {sample && <OwnPhotos className="bg-[#c7d6bb]" tile="border-[#2f4030]/50" />}
    </main>
  );
}
