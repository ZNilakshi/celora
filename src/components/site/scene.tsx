"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** A photo, or blocks of colour, that fill their place. Things fly in when it is seen, drift, and shift while the page scrolls (see .scene in globals.css). */
export function Scene({ photo, at = "50% 50%", veil = "", children }: { photo?: StaticImageData; /** Which part of the photo stays in view. */ at?: string; /** A colour over the photo. */ veil?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const seen = new IntersectionObserver(([entry]) => { el.dataset.in = String(entry.isIntersecting); }, { threshold: 0.35 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={box} data-in="false" className="scene @container-size absolute inset-0 overflow-hidden">
      {photo && <Image src={photo} alt="" fill sizes="(min-width: 1024px) 60vw, 130vw" placeholder="blur" draggable={false} style={{ objectPosition: at }} className="scene-photo rounded-none! object-cover" />}
      {veil && <div className={`absolute inset-0 ${veil}`} />}
      {children}
    </div>
  );
}

/** One thing in a scene. Place and width are in hundredths of the scene; `size` is in hundredths of its shorter side and is also what 1em follows. */
export function Fly({ x, y, size, from = [0, 12], wait = 0, deep = 0, z = 1, children }: {
  /** The middle. */ x: number; y: number; size: number; /** Where it comes from, in rem. */ from?: [number, number]; /** Seconds. */ wait?: number; /** How much it shifts while the page scrolls, in rem. */ deep?: number; z?: number; children: ReactNode;
}) {
  return (
    <div className="fly" style={{ left: `${x}%`, top: `${y}%`, width: `${size}cqmin`, fontSize: `${size / 10}cqmin`, zIndex: z, "--from-x": from[0], "--from-y": from[1], "--wait": `${wait}s`, "--deep": deep, "--pace": `${5 + ((x * 7 + y) % 4)}s` } as CSSProperties}>
      <div className="fly-in"><div className="fly-drift">{children}</div></div>
    </div>
  );
}

const TONES = { cream: "bg-[#fbf3e2] text-[#5b4636]", blush: "bg-[#f0d6ca] text-[#5b3a30]", sage: "bg-[#dfe6d6] text-[#3c4a37]", plum: "bg-[#5a0c19] text-[#fbf3e2]", white: "bg-white text-violet-deep" };
/** A round sign with a cream edge. */
export const Bubble = ({ tone = "cream", children }: { tone?: keyof typeof TONES; children: ReactNode }) => (
  <div className={`grid aspect-square place-items-center rounded-full border-[0.35em] border-[#fffaf0]/85 text-center leading-none shadow-[0_1em_2em_-0.8em_rgb(61_8_16/0.5)] ${TONES[tone]}`}><div>{children}</div></div>
);
export const Icon = ({ d, className = "w-[4.4em]" }: { d: string; className?: string }) => <svg viewBox="0 0 24 24" className={`mx-auto ${className}`} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

/** A tulip or the couple, cut out of a photo. It grows into its place. The owner wants three tulips only: red, pink and cream. */
export function Cutout({ photo, className, flip = false, still = false, sizes = "(min-width: 1024px) 30vw, 50vw" }: { photo: StaticImageData; /** Place and width. */ className: string; flip?: boolean; /** Does not sway. For people. */ still?: boolean; sizes?: string }) {
  return <div aria-hidden="true" className={`flower pointer-events-none absolute ${className}`}><Image src={photo} alt="" sizes={sizes} draggable={false} className={`${still ? "" : "flower-sway"} h-auto w-full rounded-none! ${flip ? "-scale-x-100" : ""}`} /></div>;
}
