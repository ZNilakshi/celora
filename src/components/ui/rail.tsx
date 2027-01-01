"use client";

import { Children, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

/**
 * Cards in one row that a finger moves sideways. The browser does the scrolling, so it feels like the rest of the phone.
 * With `down`, the row also stays on a phone's screen while the visitor scrolls down, and every bit of scrolling brings
 * the next card from the right. How it stays is in globals.css, under .rail-down.
 */
export function Rail({ label, wide = "", down = false, children }: {
  label: string; down?: boolean; /** Classes that turn the row into something else on larger screens. */ wide?: string; /** Each one is an <li>, with RAIL_CARD. */ children: ReactNode;
}) {
  const row = useRef<HTMLUListElement>(null);
  const drag = useRef({ x: 0, from: 0, on: false, moved: false });
  const [shown, setShown] = useState(0);

  const hold = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const last = useRef({ side: 0, down: 0, settle: 0 }); // when a finger moved the row, and when the page moved
  const count = Children.count(children);

  useEffect(() => {
    const list = row.current!, box = hold.current!, inner = stage.current!, times = last.current;
    if (!down) return;
    let page = 0;
    const way = () => box.offsetHeight - inner.offsetHeight;
    const bring = (i: number) => {
      const card = list.children[i] as HTMLElement;
      list.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - list.clientWidth / 2, behavior: "smooth" });
    };
    const onPage = () => {
      if (way() < 50) return;
      const gone = inner.getBoundingClientRect().top - box.getBoundingClientRect().top;
      const now = Math.min(count - 1, Math.max(0, Math.floor((gone / way()) * count)));
      times.down = performance.now();
      if (now !== page) bring((page = now));
    };
    // When the row has come to rest: whoever moved last is right, the finger on the row or the page.
    const onRow = () => {
      clearTimeout(times.settle);
      times.settle = window.setTimeout(() => {
        if (way() < 50) return;
        const middle = list.scrollLeft + list.clientWidth / 2;
        const away = [...list.children].map((card) => Math.abs((card as HTMLElement).offsetLeft + (card as HTMLElement).offsetWidth / 2 - middle));
        const at = away.indexOf(Math.min(...away));
        if (at === page) return;
        if (times.side < times.down) return bring(page);
        page = at;
        scrollTo({ top: box.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(inner).top) + ((at + 0.5) / count) * way(), behavior: "instant" });
      }, 160);
    };
    let x = 0, y = 0;
    const onTouch = ({ touches: [finger] }: TouchEvent) => { x = finger.clientX; y = finger.clientY; };
    const onSide = ({ touches: [finger] }: TouchEvent) => { if (Math.abs(finger.clientX - x) > Math.abs(finger.clientY - y)) times.side = performance.now(); };
    addEventListener("scroll", onPage, { passive: true });
    list.addEventListener("scroll", onRow, { passive: true });
    list.addEventListener("touchstart", onTouch, { passive: true });
    list.addEventListener("touchmove", onSide, { passive: true });
    return () => {
      clearTimeout(times.settle);
      removeEventListener("scroll", onPage);
      list.removeEventListener("scroll", onRow);
      list.removeEventListener("touchstart", onTouch);
      list.removeEventListener("touchmove", onSide);
    };
  }, [down, count]);

  const look = () => {
    const list = row.current!;
    const middle = list.scrollLeft + list.clientWidth / 2;
    const away = [...list.children].map((card) => Math.abs((card as HTMLElement).offsetLeft + (card as HTMLElement).offsetWidth / 2 - middle));
    setShown(away.indexOf(Math.min(...away)));
  };
  // Fingers and trackpads scroll by themselves. This is for a mouse.
  const end = (event: PointerEvent<HTMLUListElement>) => {
    if (!drag.current.on) return;
    drag.current.on = false;
    if (drag.current.moved) last.current.side = performance.now();
    event.currentTarget.style.scrollSnapType = "";
  };
  return (
    <div ref={hold} className={down ? "rail-down" : ""} style={{ "--cards": count } as CSSProperties}>
    <div ref={stage} className="rail-stage grid grid-cols-1">
      <ul
        ref={row} role="list" aria-label={label} onScroll={look}
        className={`rail relative -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-5 py-1 ${wide}`}
        onPointerDown={(event) => {
          drag.current = { x: event.clientX, from: event.currentTarget.scrollLeft, on: event.pointerType === "mouse" && event.button === 0 && event.currentTarget.scrollWidth > event.currentTarget.clientWidth, moved: false };
        }}
        onPointerMove={(event) => {
          const by = event.clientX - drag.current.x;
          if (!drag.current.on || (!drag.current.moved && Math.abs(by) < 6)) return;
          if (!drag.current.moved) {
            drag.current.moved = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.style.scrollSnapType = "none";
          }
          event.currentTarget.scrollLeft = drag.current.from - by;
        }}
        onPointerUp={end} onPointerCancel={end}
        onDragStart={(event) => event.preventDefault()}
        // Letting go after a pull is not a click on the card.
        onClickCapture={(event) => { if (drag.current.moved) { event.preventDefault(); event.stopPropagation(); drag.current.moved = false; } }}
      >
        {children}
      </ul>
      <div aria-hidden="true" className={`mt-5 flex justify-center gap-2 ${wide && "sm:hidden"}`}>
        {Children.toArray(children).map((_, i) => <span key={i} className={`h-2 rounded-full transition-all ${i === shown ? "w-6 bg-violet" : "w-2 bg-violet/25"}`} />)}
      </div>
    </div>
    </div>
  );
}
/** The next card always shows a little, so it is clear that there is more. */
export const RAIL_CARD = "w-[82vw] max-w-sm shrink-0 snap-center";
