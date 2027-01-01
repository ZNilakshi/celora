"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PauseIcon, PlayMark } from "@/components/ui/icons";
import hands from "./hands.jpg";
import rings from "./rings.jpg";
import sunset from "./sunset.jpg";

/** Free to use for business, no name needed. Where they come from is in docs/PROGRESS.md. */
const VIDEO = "/home/hands.mp4";
const SECONDS = 8; // for each picture; the video is 10 seconds long
const COUNT = 3;

/** The pictures at the top of the home page: which one is shown, and whether they change by themselves. */
export function useHeroShow() {
  const [shown, setShown] = useState(0);
  const [moving, setMoving] = useState(true);
  useEffect(() => {
    if (!moving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Nothing changes while the visitor is in another tab or further down the page.
    const timer = setInterval(() => { if (!document.hidden && scrollY < innerHeight * 2) setShown((now) => (now + 1) % COUNT); }, SECONDS * 1000);
    return () => clearInterval(timer);
  }, [moving, shown]);
  return { shown, setShown, moving, setMoving };
}

// The photos are a little larger than the screen, so that the hands come below the words.
const Slide = ({ on, children }: { on: boolean; children: ReactNode }) => <div data-hero-slide={on || undefined} className={`absolute inset-0 isolate overflow-hidden transition-opacity duration-1000 motion-reduce:transition-none ${on ? "" : "opacity-0"}`}>{children}</div>;
/** Keeps the white words easy to read on a photo. */
const Shade = () => <div className="absolute inset-0 bg-linear-to-b from-violet-deep/80 via-violet-deep/50 via-55% to-transparent" />;

/** A photo, a video and another photo, one after the other. */
export function HeroShow({ shown, moving }: { shown: number; moving: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  // The page comes first. The video is only fetched after it, and not on phones (the still picture is enough there), nor for visitors who save data or want no movement.
  useEffect(() => {
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving || matchMedia("(prefers-reduced-motion: reduce), (width < 48rem)").matches) return;
    const load = () => setReady(true);
    if (document.readyState === "complete") { const wait = setTimeout(load); return () => clearTimeout(wait); }
    addEventListener("load", load, { once: true });
    return () => removeEventListener("load", load);
  }, []);

  useEffect(() => {
    const film = video.current;
    if (!film) return;
    if (shown === 1 && moving) film.play().catch(() => {}); // the still picture stays when a phone does not allow it
    else film.pause();
    if (shown !== 1) {
      const back = setTimeout(() => { film.currentTime = 0; }, 1000); // after it has faded out
      return () => clearTimeout(back);
    }
  }, [shown, moving, ready]);

  return (
    <div aria-hidden="true" className="absolute inset-0 bg-violet-deep">
      {/* The couple stands below the words, and the sky above them goes into our own colour. */}
      <Slide on={shown === 0}><Image src={sunset} alt="" fill preload placeholder="blur" sizes="(max-width: 767px) 150vh, 100vw" className="top-[38%]! h-[62%]! rounded-none! object-cover object-[28%_50%] mask-t-from-70% md:top-[20%]! md:h-full!" /><div className="absolute inset-0 bg-linear-to-b from-violet-deep/60 via-violet-deep/15 via-55% to-transparent" /></Slide>
      <Slide on={shown === 1}>
        <Image src={hands} alt="" fill sizes="100vw" className="rounded-none! origin-top scale-125 object-cover object-[55%_50%]" />
        {ready && <video ref={video} src={VIDEO} muted loop playsInline preload="auto" className="absolute inset-0 size-full origin-top scale-125 object-cover object-[55%_50%]" />}
        <Shade />
      </Slide>
      <Slide on={shown === 2}><Image src={rings} alt="" fill sizes="100vw" className="rounded-none! origin-top scale-125 object-cover object-[58%_50%]" /><Shade /></Slide>
    </div>
  );
}

export function HeroButtons({ shown, setShown, moving, setMoving }: ReturnType<typeof useHeroShow>) {
  return (
    <div className="absolute inset-x-0 bottom-[max(2.5rem,8vw)] flex items-center justify-center md:right-auto md:bottom-14 md:left-7 xl:left-[max(1.75rem,calc((100vw-72rem)/2+1.75rem))]">
      {Array.from({ length: COUNT }, (_, i) => (
        <button key={i} type="button" onClick={() => setShown(i)} aria-label={`Show top picture ${i + 1} of ${COUNT}`} aria-current={shown === i || undefined} className="grid size-11 place-items-center">
          <span className={`h-2.5 rounded-full bg-ivory shadow-[0_0_0_1px_rgb(31_17_71/0.35)] transition-all ${shown === i ? "w-8" : "w-2.5 opacity-70"}`} />
        </button>
      ))}
      <button type="button" onClick={() => setMoving(!moving)} aria-label={moving ? "Stop the top pictures" : "Play the top pictures"} className="ml-2 grid size-11 place-items-center rounded-full bg-violet-deep/60 text-ivory hover:bg-violet-deep motion-reduce:hidden">{moving ? <PauseIcon /> : <PlayMark />}</button>
    </div>
  );
}
