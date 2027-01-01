"use client";

import { Children, useRef, useState, type PointerEvent, type ReactNode } from "react";

/**
 * Cards in one row that a finger moves sideways. The browser does the scrolling, so it feels like the rest of the phone.
 */
export function Rail({ label, wide = "", children }: {
  label: string; /** Classes that turn the row into something else on larger screens. */ wide?: string; /** Each one is an <li>, with RAIL_CARD. */ children: ReactNode;
}) {
  const row = useRef<HTMLUListElement>(null);
  const drag = useRef({ x: 0, from: 0, on: false, moved: false });
  const [shown, setShown] = useState(0);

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
    event.currentTarget.style.scrollSnapType = "";
  };
  return (
    <div className="grid grid-cols-1">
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
  );
}
/** The next card always shows a little, so it is clear that there is more. */
export const RAIL_CARD = "w-[82vw] max-w-sm shrink-0 snap-center";
