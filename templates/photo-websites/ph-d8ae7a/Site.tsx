import { Cover, MorePhotos, OwnPhotos, Photo } from "@/components/albums/photo";
import { arrange, type PhotoSiteProps } from "@/lib/photo-site";
import { words } from "./words";

// Layout and colours. The words, and which photo goes where, are in words.ts.
export default function Site({ photos, sample }: PhotoSiteProps) {
  const { photo, rest } = arrange(photos, words.photos);
  return (
    <main className="bg-white text-[#3d0f22]">
      <header className="grid md:grid-cols-2">
        <div className="aspect-[5/6] max-h-[85dvh] w-full md:aspect-auto md:h-dvh md:max-h-none"><Cover {...photo(0)} /></div>
        <div className="grid content-center px-6 py-12 md:px-14">
          <h1 className="text-[clamp(3rem,15vw,5.5rem)] leading-[0.95]">{words.first} <span className="block text-[#8f2f50]">&amp; {words.second}</span></h1>
          <p className="mt-6 text-lg">{words.date}</p><p>{words.place}</p>
          <p className="mt-6 max-w-[32ch] text-balance font-display text-xl leading-snug">{words.message}</p>
        </div>
      </header>
      <section className="mx-auto max-w-5xl px-3 py-12 md:py-20">
        <h2 className="px-3 text-4xl">{words.partOne}</h2>
        <div className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
          <Photo {...photo(1)} className="col-span-2 aspect-square" />
          <Photo {...photo(2)} className="aspect-[3/4] md:aspect-auto" /><Photo {...photo(3)} className="aspect-[3/4] md:aspect-auto" />
        </div>
      </section>
      <section className="bg-[#3d0f22] py-12 text-[#f8e6e6] md:py-20">
        <div className="mx-auto max-w-5xl px-3">
          <h2 className="px-3 text-4xl">{words.partTwo}</h2>
          <div className="mt-6 grid gap-2 md:grid-cols-[3fr_2fr] md:gap-3"><Photo {...photo(4)} className="aspect-[5/6] md:aspect-square" /><Photo {...photo(5)} className="aspect-square md:aspect-auto" /></div>
        </div>
      </section>
      <MorePhotos photos={rest} />
      {sample && <OwnPhotos className="bg-[#f3dfe0]" tile="border-[#8f2f50]/50" />}
    </main>
  );
}
