"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Envelope } from "@/components/invitation/envelope";
import { OPENED } from "@/components/invitation/music-button";

/** A guest on a slow phone can tap before the page's JavaScript is ready. This small script opens the envelope at once; the component takes over when it is ready. */
const EARLY_TAP = `document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-early-tap]");if(!b)return;b.parentNode.dataset.open="true";b.querySelector(".envelope").dataset.open="true"})`;

/** Covers the invitation with a named envelope until the guest taps it. */
export function EnvelopeGate({ guestName, forLabel, openLabel, seal, card, backdrop, children }: {
  guestName: string;
  forLabel: string;
  openLabel: string;
  seal: ReactNode;
  card: ReactNode;
  backdrop?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const gate = useRef<HTMLDivElement>(null);

  function openIt() {
    setOpen(true);
    dispatchEvent(new Event(OPENED));
  }

  useEffect(() => {
    if (gate.current?.dataset.open === "true") openIt(); // tapped before this was ready
  }, []);

  useEffect(() => {
    if (open) {
      content.current?.focus({ preventScroll: true });
      return;
    }
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: EARLY_TAP }} />
      <div ref={gate} className="gate grid place-items-center overflow-hidden bg-(image:--inv-gate) px-6 text-(--inv-gate-ink)" data-open={open} suppressHydrationWarning inert={open}>
        {backdrop}
        <button type="button" data-early-tap="" onClick={openIt} className="relative flex w-full max-w-[21rem] flex-col items-center gap-8 pt-24">
          <Envelope guestName={guestName} forLabel={forLabel} seal={seal} card={card} open={open} />
          <span className="flex min-h-13 items-center rounded-full border-2 border-current px-8 text-lg font-semibold">{openLabel}</span>
        </button>
      </div>
      <div ref={content} tabIndex={-1} inert={!open} className="outline-none">
        {children}
      </div>
    </>
  );
}
