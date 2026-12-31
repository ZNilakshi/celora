"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Araliya, Betel, Jasmine, Pen, Rings, Sprig } from "@/components/site/objects";
import { PauseIcon } from "@/components/ui/icons";
import type { TemplateEntry } from "@/lib/templates";
import table from "./table.jpg";

/** A table seen from above. Things come in when it is first seen, and then drift a little until the visitor stops them. */
export function Scene({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false);
  const [moving, setMoving] = useState(true);
  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setPlay(true); seen.disconnect(); } }, { threshold: 0.3 });
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={box} data-play={play} data-moving={moving} className="scene absolute inset-0 overflow-hidden">
      <div className="scene-table absolute inset-0">{children}</div>
      <button type="button" onClick={() => setMoving(!moving)} aria-label={moving ? "Stop the moving picture" : "Move the picture"} className="absolute right-4 bottom-4 z-50 grid size-11 place-items-center rounded-full bg-white text-violet shadow-lg motion-reduce:hidden">{moving ? <PauseIcon /> : <PlayMark />}</button>
    </div>
  );
}
export const PlayMark = () => <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>;

type Place = {
  /** The middle, in hundredths of the table: across, down. */
  at: [number, number];
  /** On a phone. Left out: not shown there. */
  phone?: [number, number];
  /** How wide, in em. */
  w: number;
  turn?: number;
  /** Seconds before it comes in. */
  wait?: number;
  z?: number;
};
export function Thing({ at, phone, w, turn = 0, wait = 0, z = 1, children }: Place & { children: ReactNode }) {
  const style = { "--lx": at[0], "--ly": at[1], "--sx": phone?.[0], "--sy": phone?.[1], "--turn": `${turn}deg`, "--wait": `${wait}s`, "--pace": `${6 + ((at[0] * 7 + at[1]) % 5)}s`, width: `${w}em`, zIndex: z } as CSSProperties;
  return <div className={`thing ${phone ? "" : "max-lg:hidden"}`} style={style}><div className="thing-drift">{children}</div></div>;
}

type Card = Place & { slug: string; shape?: string };
const CARDS: Card[] = [
  { slug: "poruwa-gold", at: [14, 25], phone: [13, 15], w: 11.5, turn: -5, shape: "rounded-t-[6em]! rounded-b-[0.3em]!" },
  { slug: "sarungal", at: [37, 13], phone: [16, 85], w: 10.5, turn: 3, shape: "rounded-[1.4em]!" },
  { slug: "nil-manel", at: [61, 13], phone: [50, 10], w: 10.5, turn: -2 },
  { slug: "monara", at: [86, 21], phone: [87, 16], w: 11, turn: 5, shape: "rounded-[1em]!" },
  { slug: "kedella", at: [13, 65], phone: [8, 50], w: 11, turn: 4, shape: "rounded-[5.5em]!" },
  { slug: "sihina", at: [87, 60], phone: [92, 50], w: 11, turn: -4, shape: "rounded-[1.4em]!" },
  { slug: "punchi-ali", at: [37, 88], phone: [50, 90], w: 10.5, turn: -3 },
  { slug: "rae-eliya", at: [62, 88], w: 10.5, turn: 2, shape: "rounded-t-[5.3em]! rounded-b-[0.3em]!" },
  { slug: "sandhya", at: [85, 97], phone: [86, 84], w: 11, turn: 6 },
  { slug: "meridian", at: [12, 101], w: 11, turn: -6, shape: "rounded-[0.6em]!" },
];
const FIRST = "araliya";

/** An envelope opens, its card comes out, and the other cards spread over the table. Each card opens a preview. */
export function EnvelopeScene({ templates, onOpen }: { templates: readonly TemplateEntry[]; onOpen: (id: string) => void }) {
  const find = (slug: string) => templates.find((template) => template.slug === slug && template.category !== undefined && !template.id.startsWith("custom/"));
  const card = (slug: string, shape = "rounded-[0.3em]!") => {
    const template = find(slug);
    return template && (
      <button type="button" onClick={() => onOpen(template.id)} aria-label={`Look inside ${template.name}`}
        className={`group relative block aspect-5/7 w-full overflow-hidden bg-white shadow-[0_0.9em_1.5em_-0.4em_rgb(12_5_2/0.75)] outline-offset-4! transition-transform duration-300 hover:scale-105 focus-visible:scale-105 focus-visible:outline-white! ${shape}`}>
        <Image src={template.thumbnail} alt="" width={720} height={1520} sizes="(min-width: 1024px) 15vw, 40vw" className="h-full w-full rounded-none! object-cover object-top" />
        <span className="absolute inset-0 grid place-items-center bg-violet-deep/55 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><span className="rounded-full bg-white px-4 py-2 text-base font-semibold text-violet">Open</span></span>
      </button>
    );
  };
  return (
    <Scene>
      <Image src={table} alt="" fill sizes="(min-width: 1024px) 57vw, 100vw" placeholder="blur" className="rounded-none! object-cover" />
      <Thing at={[2, 44]} phone={[2, 32]} w={9} turn={64}><Betel /></Thing>
      <Thing at={[5, 50]} w={7} turn={112}><Betel dark /></Thing>
      <Thing at={[99, 40]} phone={[99, 33]} w={8} turn={-70}><Betel dark /></Thing>
      <Thing at={[97, 3]} w={11} turn={-130}><Sprig /></Thing>
      <Thing at={[2, 4]} phone={[2, 0]} w={11} turn={140}><Sprig colour="#5d8d70" /></Thing>
      <Thing at={[69.5, 63]} w={2} turn={7} wait={3.2}><Pen /></Thing>
      <Thing at={[26.5, 44]} w={5.5} turn={-14} wait={3.1}><Rings /></Thing>
      <Thing at={[72, 36]} phone={[72, 31]} w={4.6} turn={20} wait={3}><Araliya /></Thing>
      <Thing at={[75.5, 42]} w={3.4} turn={70} wait={3.2}><Araliya petal="#ffe9e4" /></Thing>
      <Thing at={[26, 80]} phone={[29, 69]} w={4.2} turn={46} wait={3.3}><Araliya /></Thing>
      <Thing at={[27, 61]} w={8} turn={74} wait={3.2}><Jasmine /></Thing>

      {CARDS.map(({ slug, shape, ...place }, i) => <Thing key={slug} {...place} wait={2.5 + i * 0.09} z={3}>{card(slug, shape)}</Thing>)}

      <div className="letter letter-back" aria-hidden="true"><svg viewBox="0 0 260 170" className="size-full"><rect width="260" height="170" rx="7" fill="#cbbfdf" /><path d="M0 7L130 100 260 7V0H0z" fill="#b3a4cf" /></svg><svg viewBox="0 0 260 105" className="letter-open"><path d="M2 105L118 8Q130 0 142 8L258 105z" fill="#cbbfdf" stroke="#b9a9d6" strokeWidth="1.5" /></svg></div>
      <div className="letter-card">{card(FIRST)}</div>
      <div className="letter letter-front" aria-hidden="true">
        <svg viewBox="0 0 260 170" className="size-full"><path d="M0 5L130 98 260 5V163Q260 170 253 170H7Q0 170 0 163z" fill="#f7f3fc" /><path d="M2 168L112 78Q130 66 148 78L258 168" fill="#fffdfa" stroke="#d8cee8" strokeWidth="1.5" /></svg>
        <div className="letter-flap"><svg viewBox="0 0 260 120" className="size-full overflow-visible"><path d="M7 0H253Q260 0 256 5L140 100Q130 108 120 100L4 5Q0 0 7 0z" fill="#ece4f6" stroke="#d3c7e6" strokeWidth="1.5" /><circle cx="130" cy="96" r="17" fill="#4b2382" /><circle cx="130" cy="96" r="12.500" fill="none" stroke="#a78ad0" strokeWidth="1.5" /><path d="M130 105C117 96 124 86 130 92 136 86 143 96 130 105z" fill="#e8dcf7" /></svg></div>
      </div>
    </Scene>
  );
}
