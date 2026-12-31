"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Envelope } from "@/components/invitation/envelope";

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
      <div className="gate grid place-items-center overflow-hidden bg-(image:--inv-gate) px-6 text-(--inv-gate-ink)" data-open={open} inert={open}>
        {backdrop}
        <button type="button" onClick={() => setOpen(true)} className="relative flex w-full max-w-[21rem] flex-col items-center gap-8 pt-24">
          <Envelope guestName={guestName} forLabel={forLabel} seal={seal} card={card} open={open} />
          <span className="flex min-h-11 items-center border-b border-current text-lg">{openLabel}</span>
        </button>
      </div>
      <div ref={content} tabIndex={-1} inert={!open} className="outline-none">
        {children}
      </div>
    </>
  );
}
