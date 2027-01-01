import type { StaticImageData } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { BackLink } from "@/components/site/back-link";
import white from "@/components/site/flowers/cream.webp";
import pale from "@/components/site/flowers/pink.webp";
import yellow from "@/components/site/flowers/red.webp";
import { Cutout } from "@/components/site/scene";
import type { DesignLook } from "@/lib/design-choices";

/**
 * The top of each page of designs, of the plans and of the photo websites. All are quiet, as the owner asked: a soft light ground, one dark green word, a thin line and one tulip.
 * They differ in the colour of the ground, the tulip and the side it stands on. --tint is the ground at the top; it becomes white further down.
 */
type Look = DesignLook | "plans" | "albums";
export const LOOKS: Record<Look, { tint: string; tulip: StaticImageData; flip?: boolean; /** On computers the tulip stands on the left and the words on the right. */ mirrored?: boolean; /** What the large word says, when it is not the name. */ says?: string }> = {
  wedding: { tint: "#ebe8e1", tulip: white, flip: true },
  homecoming: { tint: "#dce2ea", tulip: pale, mirrored: true },
  both: { tint: "#e0e7dd", tulip: yellow },
  birthday: { tint: "#f2e7e0", tulip: yellow, mirrored: true },
  corporate: { tint: "#e4e9ea", tulip: white },
  "baby-shower": { tint: "#e1ebf1", tulip: pale, flip: true },
  all: { tint: "#eae9ed", tulip: white, mirrored: true, says: "Designs" },
  albums: { tint: "#e9e4e6", tulip: white, flip: true },
  plans: { tint: "#e3e8e6", tulip: pale },
};

export function DesignPage({ look, name, title, text, children }: { look: Look; name: string; title: string; text: string; children: ReactNode }) {
  const { tint, tulip, flip, mirrored, says = name } = LOOKS[look];
  return (
    <div data-look={look} style={{ "--tint": tint } as CSSProperties} className="designs-page under-bar relative isolate overflow-hidden bg-linear-to-b from-(--tint) via-[color-mix(in_srgb,var(--tint)_45%,white)] via-[50rem] to-ivory to-[75rem] pb-20 md:pb-28">
      <div className="page-width pt-4 md:pt-7">
        {look !== "plans" && look !== "albums" && <BackLink href="/designs">Choose another event</BackLink>}
        <div className={`relative mt-4 flex flex-col border-b border-violet-deep/30 pb-10 md:mt-5 md:pb-14 ${mirrored ? "md:items-end md:text-right" : ""}`}>
          <p aria-hidden="true" className="poster-word kind-word text-violet-deep" style={{ "--letters": Math.max(look === "albums" ? 7 : 6, says.length) } as CSSProperties}>{says}</p>
          <div aria-hidden="true" className="absolute inset-0">
            <Cutout photo={tulip} flip={flip} sizes="24rem" className={`top-10 -right-[14%] w-[44%] max-w-[13rem] md:max-w-none ${tulip === white ? "md:w-[min(24rem,26vw)]" : "md:w-[min(16rem,18vw)]"} ${mirrored ? "md:top-4 md:right-auto md:left-0" : "md:-top-10 md:right-0"}`} />
          </div>
          <div className="relative mt-6 max-w-[64%] text-violet-deep md:mt-8 md:max-w-xl">
            <h1 className="text-4xl text-balance md:text-6xl">{title}</h1>
            <p className="mt-3 text-balance md:text-lg">{text}</p>
          </div>
        </div>
        <div className="relative pt-10 md:pt-14">{children}</div>
      </div>
    </div>
  );
}
