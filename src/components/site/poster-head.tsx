import type { StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Cutout } from "./scene";

/** The top of one part of the home page, like a printed poster: a very large word, a block of colour, and a tulip or the couple over the letters. They stand on the lower edge. */
export function PosterHead({ word, title, picture, place, people = false, block, tone = "text-violet", children }: {
  /** Short, and only for the eye. */ word: string; title: string; picture: StaticImageData; /** Place and width of the picture. */ place: string; people?: boolean; /** Colour and place of the block. */ block: string; /** Colour of the word. */ tone?: string; children?: ReactNode;
}) {
  return (
    <div className="poster-head relative mb-10 min-h-88 md:mb-16 md:min-h-[35rem]">
      <div aria-hidden="true" className={`absolute bottom-0 ${block}`} />
      <p aria-hidden="true" className={`poster-word relative ${tone}`} style={{ "--letters": word.length } as CSSProperties}>{word}</p>
      <Cutout photo={picture} className={place} still={people} sizes="(min-width: 768px) 30rem, 60vw" />
      <div className="relative mt-6 max-w-[13.5rem] md:mt-9 md:max-w-lg">
        <h2 className="text-[clamp(2.1rem,4.6vw,3.75rem)]">{title}</h2>
        {children && <p className={`mt-4 text-ink-soft md:max-w-[38ch] md:text-lg ${people ? "max-w-[9.75rem]" : "max-w-[11.5rem]"}`}>{children}</p>}
      </div>
    </div>
  );
}
