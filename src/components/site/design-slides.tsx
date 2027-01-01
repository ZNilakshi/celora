"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { createHref } from "@/components/site/phone-preview";
import { Button, ButtonLink } from "@/components/ui/button";
import { PhoneFrame } from "@/components/ui/phone-frame";
import type { EventType } from "@/lib/invitation";
import type { TemplateEntry } from "@/lib/templates";

const control = "grid size-11 place-items-center rounded-full border border-violet text-violet hover:bg-violet hover:text-ivory";
const Arrow = ({ back = false }: { back?: boolean }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={back ? "rotate-180" : ""}><path d="M4 12h15M13 6l6 6-6 6" /></svg>;

/** Designs to swipe. They only move when the visitor moves them: the design in the middle is large, and the ones beside it are smaller. */
export function DesignSlides({ event, title, alone, designs, onPreview }: {
  event: EventType; title: string; /** The only row: the page already says what it is. */ alone: boolean; designs: TemplateEntry[]; onPreview: (design: TemplateEntry) => void;
}) {
  // Two designs are shown twice, so there is always one on each side.
  const slides = designs.length === 2 ? [...designs, ...designs] : designs;
  const count = slides.length;
  const [active, setActive] = useState(0);
  const touch = useRef({ x: 0, at: 0, width: 1, on: false, moved: false });
  /** How far a finger has pulled the slides, where 1 is one whole design. Null when nothing is pulled. */
  const [pull, setPull] = useState<number | null>(null);
  const pulling = pull !== null;
  const move = (by: number) => setActive((now) => (now + by + count) % count);

  return (
    <section className="glide scroll-mt-28 md:scroll-mt-40" aria-label={`${title} designs`} aria-roledescription="carousel">
      <h2 className={alone ? "sr-only" : "text-center text-3xl md:text-4xl"}>{title}</h2>
      <ul
        className="-mx-5 grid cursor-grab touch-pan-y select-none active:cursor-grabbing justify-items-center overflow-x-clip py-7 md:-mx-10 lg:mx-0"
        // The slides follow the finger or the mouse, then settle on the nearest design. A quick flick is enough.
        // Up and down stays with the page (touch-pan-y): the browser then sends onPointerCancel.
        onPointerDown={(event) => {
          touch.current = { x: event.clientX, at: event.timeStamp, width: (event.currentTarget.firstElementChild as HTMLElement).offsetWidth, on: count > 1 && event.isPrimary && event.button === 0, moved: false };
        }}
        onPointerMove={(event) => {
          const now = touch.current, by = event.clientX - now.x;
          if (!now.on || (!now.moved && Math.abs(by) < 6)) return;
          if (!now.moved) {
            now.moved = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          setPull(Math.max(-1, Math.min(1, by / now.width)));
        }}
        onPointerUp={(event) => {
          const now = touch.current, by = event.clientX - now.x;
          if (now.on && now.moved) {
            const flick = Math.abs(by) > 24 && Math.abs(by) / (event.timeStamp - now.at) > 0.35;
            if (flick || Math.abs(by) / now.width > 0.15) move(by < 0 ? 1 : -1);
          }
          now.on = false;
          setPull(null);
        }}
        onPointerCancel={() => { touch.current.on = false; setPull(null); }}
        onDragStart={(event) => event.preventDefault()}
        // Letting go after a pull is not a tap on a button.
        onClickCapture={(event) => { if (touch.current.moved) { event.preventDefault(); event.stopPropagation(); touch.current.moved = false; } }}
      >
        {slides.map((design, i) => {
          const ahead = (i - active + count) % count;
          const place = ahead === 0 ? 0 : ahead === 1 ? 1 : ahead === count - 1 ? -1 : null;
          const at = (place ?? 0) + (pull ?? 0);
          // The second copy of a design is only for the eye and the mouse.
          const copy = designs.length === 2 && place === -1;
          return (
            <li
              key={i} aria-hidden={copy || undefined} data-middle={place === 0 || undefined}
              // Moving with the keyboard brings the design to the middle.
              onFocus={(event) => { if (event.target.matches(":focus-visible")) setActive(i); }}
              style={{ transform: place === null ? "scale(0.8)" : `translateX(${at * 96}%) scale(${1 - 0.2 * Math.min(1, Math.abs(at))})` }}
              className={`flex w-[66vw] max-w-72 flex-col [grid-area:1/1] ${pulling ? "" : "transition-[transform,opacity] duration-700 ease-out"} ${place === 0 ? "z-10" : ""} ${place === null ? "invisible opacity-0" : ""}`}
            >
              <PhoneFrame>
                <Image
                  src={design.thumbnail} alt={`${design.name} invitation`} width={720} height={1520} sizes="(min-width: 768px) 288px, 66vw" draggable={false}
                  style={{ backgroundColor: design.colours.background }} className={`aspect-9/19 w-full object-cover object-top ${place ? "cursor-pointer" : ""}`} onClick={() => setActive(i)}
                />
              </PhoneFrame>
              <div className="flex flex-1 flex-col gap-4 bg-ivory pt-5 text-center">
                <div className="flex-1">
                  <h3 className="text-2xl">{design.name}</h3>
                  <p className="mt-1.5 leading-snug text-ink-soft">{design.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button className="min-h-14 px-2" tabIndex={copy ? -1 : undefined} onClick={() => onPreview(design)} aria-label={`Preview ${design.name}`}>Preview</Button>
                  <ButtonLink variant="secondary" className="min-h-14 px-2" tabIndex={copy ? -1 : undefined} href={createHref(design.id, event)} aria-label={`Create with ${design.name}`}>Create</ButtonLink>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {count > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button type="button" className={control} aria-label={`Previous ${title} design`} onClick={() => move(-1)}><Arrow back /></button>
          <button type="button" className={control} aria-label={`Next ${title} design`} onClick={() => move(1)}><Arrow /></button>
        </div>
      )}
    </section>
  );
}
