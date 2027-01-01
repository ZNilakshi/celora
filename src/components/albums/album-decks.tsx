"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayMark } from "@/components/ui/icons";
import { ALBUM_SAMPLES, albumPage } from "@/lib/albums";

const BEAT = 1100; // milliseconds. Every beat, one of the four websites goes to its next page.
/** In front, second, third, and going away to the side. */
const SHEETS = ["z-30", "z-20 translate-x-[5%] translate-y-[9%] rotate-3", "z-10 -translate-x-[3%] translate-y-[15%] -rotate-3", "z-40 -translate-x-[70%] -translate-y-[6%] -rotate-12 opacity-0"];

/** Each photo website is a pile of its own pages. The front page goes away by itself and the next one comes. The whole pile leads to the page of that website. */
export function AlbumDecks({ level = 3 }: { /** Of the titles. */ level?: 2 | 3 }) {
  const box = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const [moving, setMoving] = useState(true);
  const Title = level === 2 ? "h2" : "h3";

  useEffect(() => {
    if (!moving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false;
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; });
    watch.observe(box.current!);
    const timer = setInterval(() => { if (seen && !document.hidden) setBeat((now) => now + 1); }, BEAT);
    return () => { clearInterval(timer); watch.disconnect(); };
  }, [moving]);

  return (
    <div ref={box}>
      <ul aria-label="Photo websites" className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-4 lg:gap-x-10">
        {ALBUM_SAMPLES.map(({ slug, name, pages }, i) => {
          const shown = Math.floor((beat + 3 - i) / 4) % pages.length;
          return (
            <li key={slug} className="glide">
              <Link href={`/albums/${slug}`} className="group block">
                <div aria-hidden="true" className="relative mb-[14%] aspect-8/5 transition-transform duration-500 group-hover:-translate-y-2">
                  {pages.map((page, n) => {
                    const place = (n - shown + pages.length) % pages.length;
                    return <Image key={page} data-front={place === 0 || undefined} src={albumPage(slug, n)} alt="" width={1280} height={800} sizes="(min-width: 1024px) 20vw, 45vw" className={`absolute inset-0 size-full rounded-none! object-cover shadow-[0_18px_36px_-14px_rgb(60_54_18/0.5)] transition-[translate,rotate,opacity] duration-1000 ease-in-out motion-reduce:transition-none ${SHEETS[place]}`} />;
                  })}
                </div>
                <Title className="text-xl leading-tight md:text-2xl"><span className="bg-[linear-gradient(var(--sun),var(--sun))] bg-size-[100%_0.28em] bg-position-[0_88%] bg-no-repeat transition-[background-size] duration-300 group-hover:bg-size-[100%_0.6em]">{name}</span></Title>
              </Link>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => setMoving(!moving)} aria-label={moving ? "Stop the changing pages" : "Let the pages change"} className="mx-auto mt-5 grid size-11 place-items-center rounded-full bg-white text-violet shadow-md motion-reduce:hidden">{moving ? <PauseIcon /> : <PlayMark />}</button>
    </div>
  );
}
