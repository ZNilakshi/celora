import { Cover, MorePhotos, OwnPhotos, Photo } from "@/components/albums/photo";
import { arrange, type PhotoSiteProps } from "@/lib/photo-site";
import { words } from "./words";

// Layout and colours. The words, and which photo goes where, are in words.ts.
export default function Site({ photos, sample }: PhotoSiteProps) {
  const { photo, rest } = arrange(photos, words.photos);
  return (
    <main className="bg-[#e6f0f7] text-[#27425a]">
      <header className="mx-auto max-w-5xl px-6 pt-10 text-center md:pt-16">
        <p className="text-lg">{words.hello}</p>
        <h1 className="mt-1 text-[clamp(4rem,22vw,8rem)] leading-none text-[#b04e2a]">{words.name}</h1>
        <div className="mx-auto mt-7 aspect-square w-full max-w-md overflow-hidden rounded-full border-8 border-white"><Cover {...photo(0)} /></div>
      </header>
      <dl className="mx-auto mt-8 grid max-w-lg grid-cols-3 divide-x divide-[#27425a]/25 px-3 text-center">
        {words.facts.map(([term, value]) => <div key={term} className="px-2"><dt>{term}</dt><dd className="font-display text-xl leading-tight">{value}</dd></div>)}
      </dl>
      <section className="mx-auto max-w-4xl px-4 py-14 md:py-20">
        <h2 className="text-center text-4xl">{words.photosTitle}</h2>
        <div className="mt-7 grid grid-cols-2 gap-4 md:gap-6">
          <Photo {...photo(1)} className="aspect-[3/4] rounded-[2rem]" /><Photo {...photo(2)} className="mt-10 aspect-[3/4] rounded-[2rem]" />
          <Photo {...photo(3)} className="aspect-[3/4] rounded-[2rem]" /><Photo {...photo(4)} className="mt-10 aspect-[3/4] rounded-[2rem]" />
        </div>
      </section>
      <section className="bg-[#27425a] px-6 py-14 text-center text-white"><p className="mx-auto max-w-[26ch] font-display text-3xl leading-snug">{words.message}</p><p className="mt-4">{words.from}</p></section>
      <MorePhotos photos={rest} />
      {sample && <OwnPhotos className="bg-[#f8d9c4]" tile="rounded-2xl border-[#b04e2a]/50" />}
    </main>
  );
}
