"use client";

import type { StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";

export type ClipFile = { /** In public/home, with a -small file for phones. */ name: string; picture: StaticImageData; /** Which part stays in view. */ at?: string; /** The file is small already, so phones have none of their own. */ oneSize?: boolean };
const SECONDS = 7; // for each video, when there are several. A shorter one gives way just before its end.
const endOf = (film: HTMLVideoElement) => Math.min(SECONDS, film.duration - 0.8);

/**
 * Small videos without sound, one after the other, that fill their frame. They load and play only while they are seen.
 * Until then, and for visitors who save data or want no movement, there is a picture.
 */
export function Clips({ files, moving, shown, onShow }: { files: readonly ClipFile[]; moving: boolean; /** Left out when the page does not need to know which video is on. */ shown?: number; onShow?: (now: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [own, setOwn] = useState(0);
  const now = shown ?? own, setNow = onShow ?? setOwn;
  const next = (now + 1) % files.length;

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.2 });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const films = [...box.current!.children] as HTMLVideoElement[], film = films[now];
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!seen || !moving || saving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const load = (i: number) => { if (!films[i].src) films[i].src = `/home/${files[i].name}${innerWidth < 768 && !files[i].oneSize ? "-small" : ""}.mp4`; };
    // The page itself comes first.
    const start = () => {
      load(now);
      if (film.currentTime >= endOf(film)) film.currentTime = 0;
      film.play().catch(() => {}); // a phone that saves its battery may say no
    };
    const ready = () => { load(next); films[next].preload = "auto"; };
    film.addEventListener("playing", ready, { once: true });
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    return () => {
      removeEventListener("load", start);
      film.removeEventListener("playing", ready);
      film.pause();
    };
  }, [seen, moving, now, next, files]);

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden">
      {files.map(({ name, picture, at = "object-center" }, i) => (
        <video
          key={name} data-on={i === now || undefined} poster={picture.src} muted playsInline loop={files.length === 1} preload="none"
          onTimeUpdate={(event) => {
            if (files.length > 1 && i === now && event.currentTarget.currentTime >= endOf(event.currentTarget)) setNow(next);
          }}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${at} ${i === now ? "" : "opacity-0"}`}
        />
      ))}
    </div>
  );
}
