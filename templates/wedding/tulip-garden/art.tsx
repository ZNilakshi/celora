import Image, { type StaticImageData } from "next/image";
import bouquet from "@/components/site/flowers/bouquet.webp";
import white from "@/components/site/flowers/cream.webp";
import pale from "@/components/site/flowers/pink.webp";
import yellow from "@/components/site/flowers/red.webp";

/** One tulip of the garden: its middle from the left and how much of it is below the edge in %, and its width. One step of the width is --tulip below. */
type Plant = { photo: StaticImageData; x: number; down: number; width: number; turn?: number; flip?: boolean; wide?: boolean };
const PLANTS: Plant[] = [
  { photo: pale, x: 4, down: 34, width: 9.5, turn: -6 },
  { photo: yellow, x: 96, down: 26, width: 10, turn: 5, flip: true },
  { photo: white, x: 73, down: 42, width: 13 },
  { photo: yellow, x: 27, down: 32, width: 10.5, turn: -3 },
  { photo: pale, x: 52, down: 20, width: 9.5, turn: 3 },
  // Only where the screen is wide.
  { photo: bouquet, x: 14, down: 34, width: 17, wide: true },
  { photo: white, x: 38, down: 44, width: 14, wide: true, flip: true },
  { photo: bouquet, x: 86, down: 32, width: 18, wide: true, flip: true },
  { photo: pale, x: 64, down: 40, width: 11, wide: true },
];

/** Real tulips that grow from the lower edge, from side to side. */
export function TulipRow() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden [--tulip:min(1.9svh,1.3rem)] md:[--tulip:min(2.5svh,1.5rem)]">
      {PLANTS.map(({ photo, x, down, width, turn = 0, flip, wide }, i) => (
        <span key={i} className={`absolute bottom-0 ${wide ? "hidden md:block" : ""}`} style={{ left: `${x}%`, width: `calc(${width} * var(--tulip))`, transform: `translate(-50%, ${down}%) rotate(${turn}deg)` }}>
          <Image src={photo} alt="" sizes="24rem" className={`h-auto w-full ${flip ? "-scale-x-100" : ""}`} />
        </span>
      ))}
    </div>
  );
}

/** The head of a tulip in a round seal. */
export const TulipSeal = ({ ground }: { ground: string }) => (
  <span className="relative block size-full overflow-hidden rounded-full" style={{ background: ground }}>
    <Image src={yellow} alt="" sizes="6rem" loading="eager" className="absolute top-[14%] left-[16%] h-auto w-[70%] max-w-none" />
  </span>
);
