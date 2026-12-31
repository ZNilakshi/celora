import { Cover, MorePhotos, OwnPhotos, Photo } from "@/components/albums/photo";
import { arrange, type PhotoSiteProps } from "@/lib/photo-site";
import { words } from "./words";

// Layout and colours. The words, and which photo goes where, are in words.ts.
export default function Site({ photos, sample }: PhotoSiteProps) {
  const { photo, rest } = arrange(photos, words.photos);
  return (
    <main className="bg-[#12343b] text-[#fff0e0]">
      <header className="relative h-[92dvh] overflow-hidden">
        <Cover {...photo(0)} />
        <div className="absolute inset-x-0 top-0 bg-linear-to-b from-[#12343b] via-[#12343b]/75 to-transparent px-6 pt-12 pb-24 text-center">
          <h1 className="text-[clamp(2.5rem,12vw,5rem)] leading-none">{words.names}</h1>
          <p className="mt-3 text-lg">{words.intro}</p>
        </div>
      </header>
      <nav aria-label="Chapters" className="grid grid-cols-2 text-center font-semibold">
        <a href="#before" className="flex min-h-14 items-center justify-center bg-[#f0a35e] px-2 text-[#12343b]">The pre-shoot</a><a href="#day" className="flex min-h-14 items-center justify-center bg-[#fff0e0] px-2 text-[#12343b]">The wedding day</a>
      </nav>
      <section id="before" className="py-14 md:py-20">
        <div className="mx-auto max-w-5xl px-6"><h2 className="text-4xl text-[#f0a35e]">The pre-shoot</h2><p className="mt-3 max-w-[40ch]">{words.beforeText}</p></div>
        <div tabIndex={0} role="region" aria-label="Pre-shoot photos, scroll sideways" className="mt-7 flex snap-x gap-3 overflow-x-auto px-6 pb-3 md:justify-center">
          <Photo {...photo(1)} className="aspect-[4/5] w-[74vw] max-w-72 shrink-0 snap-center" /><Photo {...photo(2)} className="aspect-[4/5] w-[74vw] max-w-72 shrink-0 snap-center" /><Photo {...photo(3)} className="aspect-[4/5] w-[74vw] max-w-72 shrink-0 snap-center" />
        </div>
      </section>
      <section id="day" className="bg-[#fff0e0] px-3 py-14 text-[#12343b] md:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="px-3"><h2 className="text-4xl">The wedding day</h2><p className="mt-3">{words.dayText}</p></div>
          <div className="mt-7 grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3"><Photo {...photo(4)} className="col-span-2 aspect-[6/5] md:col-span-1 md:aspect-[4/5]" /><Photo {...photo(5)} className="aspect-[4/5]" /><Photo {...photo(6)} className="aspect-[4/5]" /></div>
        </div>
      </section>
      <MorePhotos photos={rest} />
      {sample && <OwnPhotos className="bg-[#12343b]" tile="border-[#f0a35e]/70" />}
    </main>
  );
}
