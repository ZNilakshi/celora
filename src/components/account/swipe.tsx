"use client";

import { useRef, useState, type ReactNode } from "react";

/** Two websites: side by side where there is room, and one swipe apart on a phone. Each child is an <li> with the SLIDE class. */
export function Swipe({ names, children }: { names: string[]; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const [now, setNow] = useState(0);
  const middle = (item: HTMLElement) => item.offsetLeft + item.offsetWidth / 2;
  const show = (i: number) => { const all = list.current!; all.scrollTo({ left: middle(all.children[i] as HTMLElement) - all.clientWidth / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  return (
    <>
      <div role="group" aria-label="Which website" className="mx-auto mb-5 grid w-full max-w-xs grid-cols-2 gap-1 rounded-full border border-line bg-white p-1 sm:hidden">
        {names.map((name, i) => <button key={name} type="button" aria-pressed={i === now} onClick={() => show(i)} className="min-h-11 rounded-full font-semibold text-ink-soft aria-pressed:bg-(--sun) aria-pressed:text-violet-deep">{name}</button>)}
      </div>
      <ul
        ref={list}
        onScroll={({ currentTarget: all }) => {
          const centre = all.scrollLeft + all.clientWidth / 2;
          const near = ([...all.children] as HTMLElement[]).map((item) => Math.abs(middle(item) - centre));
          setNow(near.indexOf(Math.min(...near)));
        }}
        className="relative flex items-start gap-4 max-sm:-mx-5 max-sm:snap-x max-sm:snap-mandatory max-sm:overflow-x-auto max-sm:px-[21%] max-sm:pb-4 max-sm:[scrollbar-width:none] sm:grid sm:grid-cols-2 sm:gap-6"
      >
        {children}
      </ul>
    </>
  );
}
