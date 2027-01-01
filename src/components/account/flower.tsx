import Image from "next/image";
import bouquet from "@/components/site/flowers/bouquet.webp";
import white from "@/components/site/flowers/cream.webp";
import pale from "@/components/site/flowers/pink.webp";

const FLOWERS = { white, pale, bouquet };
export type FlowerKind = keyof typeof FLOWERS;

/** A real tulip, cut out of a photo. Decoration only. Give it a place and a height. */
export function Flower({ kind = "white", className = "" }: { kind?: FlowerKind; className?: string }) {
  return <Image src={FLOWERS[kind]} alt="" aria-hidden="true" sizes="(min-width: 768px) 20rem, 11rem" draggable={false} className={`pointer-events-none w-auto max-w-none rounded-none! select-none ${className}`} />;
}
