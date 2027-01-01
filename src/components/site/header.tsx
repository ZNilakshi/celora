"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

/** One kind of event in the menu. */
export type MenuEvent = { slug: string; name: string; tint: string; picture: string };

const link = "flex min-h-11 items-center rounded-full px-4 font-medium transition-colors hover:bg-ivory/12";
const more = [["Photo websites", "/albums"], ["Plans", "/plans"], ["Sign in", "/sign-in"]];

/** The tulip of the tab icon (app/icon.svg), without its ground. */
const Tulip = () => (
  <svg viewBox="10 4 44 56" aria-hidden="true" className="h-8 md:h-9">
    <path d="M32 36V58" stroke="#8fae4e" strokeWidth="4.5" strokeLinecap="round" /><path d="M32 57C20 56 14 49 13 40c10 1 17 7 19 17Z" fill="#8fae4e" /><path d="M32 57c12-1 18-8 19-17-10 1-17 7-19 17Z" fill="#a9c466" />
    <path d="M15 9c7 2 11 6 13 11l4-14 4 14c2-5 6-9 13-11 3 15-2 33-17 33S12 24 15 9Z" fill="#f3cd4e" /><path d="M32 6c9 9 11 26 0 36-11-10-9-27 0-36Z" fill="#fbe69a" />
  </svg>
);

/**
 * One dark green bar that floats over the page and stays at the top. It opens downwards: the kinds of events, and on phones the whole menu.
 * It is --bar high with its space. A page with a colour of its own at the top lies under it (.under-bar in globals.css).
 */
export function SiteHeader({ events }: { events: MenuEvent[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      // Only the button for this size of screen can take it.
      root.current!.querySelectorAll<HTMLElement>("[aria-expanded]").forEach((button) => button.focus());
    };
    const away = (event: Event) => { if (!root.current!.contains(event.target as Node)) setOpen(false); };
    addEventListener("keydown", key);
    addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", away); };
  }, [open]);

  const toggle = { type: "button", "aria-expanded": open, "aria-controls": "site-menu", onClick: () => setOpen(!open) } as const;
  return (
    <header ref={root} className="pointer-events-none sticky top-0 z-30 h-(--bar) px-3 pt-3 md:px-6 md:pt-4 print:hidden">
      <a href="#main" className="sr-only focus:not-sr-only focus:pointer-events-auto focus:absolute focus:z-50 focus:bg-ivory focus:p-3 focus:text-violet">Skip to content</a>
      <nav aria-label="Main" className="pointer-events-auto mx-auto max-w-[calc(var(--page,72rem)-3rem)] overflow-hidden rounded-[1.9rem] bg-violet-deep text-ivory shadow-[0_0.9rem_2rem_-0.9rem_rgb(30_38_14/0.65)]">
        <div className="flex min-h-15 items-center pr-2 pl-4 md:min-h-16 md:pr-2.5 md:pl-6">
          <Link href="/" onClick={close} className="mr-auto flex min-h-11 items-center gap-2 font-display text-[1.75rem] leading-none md:mr-6 md:text-[2rem]"><Tulip />Celora</Link>
          <div className="mr-auto hidden items-center md:flex">
            <button {...toggle} className={`${link} gap-2 ${open ? "bg-ivory/12" : ""}`}>
              Designs
              <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-4 fill-none stroke-current stroke-2 transition-transform ${open ? "rotate-180" : ""}`}><path d="M5 9l7 7 7-7" /></svg>
            </button>
            {more.slice(0, 2).map(([label, href]) => <Link key={href} href={href} onClick={close} className={link}>{label}</Link>)}
          </div>
          <Link href="/sign-in" onClick={close} className={`${link} max-md:hidden`}>Sign in</Link>
          <Link href="/sign-up" onClick={close} className="ml-1 flex min-h-11 items-center rounded-full bg-ivory px-5 font-semibold text-violet-deep transition-colors hover:bg-(--butter)">Create<span className="max-lg:sr-only">&nbsp;your invitation</span></Link>
          <button {...toggle} aria-label="Menu" className="ml-1 grid size-11 place-items-center rounded-full md:hidden">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-none stroke-current stroke-[1.8]"><path d={open ? "M6 6l12 12M18 6L6 18" : "M4 8.500h16M4 15.500h16"} /></svg>
          </button>
        </div>
        <div id="site-menu" hidden={!open} className="max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain px-3 pt-1 pb-3 md:px-4 md:pb-4">
          {open && <>
            <ul aria-label="Designs for" className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
              {events.map(({ slug, name, tint, picture }) => (
                <li key={slug} className="last:col-span-2">
                  <Link href={`/designs/${slug}`} onClick={close} style={{ "--tint": tint } as CSSProperties} className="group relative flex h-20 items-center overflow-hidden rounded-[1.1rem] bg-(--tint) pr-11 pl-3 font-display text-[1.05rem] leading-tight text-violet-deep sm:pl-4 sm:text-lg lg:h-32 lg:pr-28 lg:pl-5 lg:text-2xl">
                    {name}
                    <Image src={picture} alt="" width={720} height={1520} sizes="96px" className="absolute top-5 right-2 w-9 rotate-6 rounded-md! shadow-[0_0.5rem_1rem_-0.25rem_rgb(40_48_30/0.45)] transition-transform duration-300 group-hover:-translate-y-1.5 motion-reduce:transition-none sm:right-3 sm:w-10 lg:top-4 lg:right-5 lg:w-[5.25rem]" />
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-2 divide-y divide-ivory/15 px-2 md:hidden">
              {more.map(([label, href]) => <li key={href}><Link href={href} onClick={close} className="flex min-h-13 items-center font-display text-xl">{label}</Link></li>)}
            </ul>
          </>}
        </div>
      </nav>
    </header>
  );
}
