"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";

export type DesignOption = { id: string; name: string; thumbnail: string };

/** Their own invitation in one design, as a small picture. It loads when it is seen. Until then the sample picture is there. */
function LivePicture({ eventId, design, ready = true }: { eventId: string; design: DesignOption; ready?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);
  const [seen, setSeen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const size = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    const sight = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); sight.disconnect(); } });
    if (box.current) { size.observe(box.current); sight.observe(box.current); }
    return () => { size.disconnect(); sight.disconnect(); };
  }, []);

  return (
    <span ref={box} aria-hidden="true" className="relative block aspect-[9/16] overflow-hidden rounded-xl bg-mist">
      <Image src={design.thumbnail} alt="" width={720} height={1520} sizes="(min-width: 768px) 15rem, 44vw" className="size-full rounded-none! object-cover object-top" />
      {seen && ready && width > 0 && (
        <iframe src={`/my-invitation/${eventId}?design=${encodeURIComponent(design.id)}`} title="" tabIndex={-1} onLoad={() => setLoaded(true)} style={{ transform: `scale(${width / 360})` }} className={`pointer-events-none absolute top-0 left-0 h-160 w-90 origin-top-left border-0 bg-white transition-opacity duration-300 ${loaded ? "" : "opacity-0"}`} />
      )}
    </span>
  );
}

/** The chosen design, and a window with all the designs for when they want another one. */
export function DesignChoice({ eventId, designs, value, save, onChange }: { eventId: string; designs: DesignOption[]; value: string; /** Saves what they typed, so the pictures have it. */ save: () => Promise<boolean>; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const current = designs.find((design) => design.id === value);

  function show() {
    setReady(false);
    setOpen(true);
    save().finally(() => setReady(true));
  }

  return (
    <div className="flex items-center gap-5">
      {current && <div className="w-24 shrink-0"><LivePicture key={current.id} eventId={eventId} design={current} /></div>}
      <div className="grid min-w-0 justify-items-start gap-3">
        <p><span className="block text-ink-soft">Your design</span><strong className="font-display text-2xl font-normal">{current?.name}</strong></p>
        {designs.length > 1 && <Button variant="secondary" onClick={show}>Change design</Button>}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} label="Choose a design" className="h-dvh max-h-none w-full max-w-none overflow-y-auto bg-ivory text-ink md:h-[min(92dvh,58rem)] md:w-[min(94vw,68rem)] md:rounded-3xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-ivory/95 px-5 py-3 backdrop-blur md:px-8 md:pt-6">
          <div><h2 className="text-3xl">Choose a design</h2><p className="text-ink-soft">Your words stay the same.</p></div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-mist"><CloseIcon /></button>
        </div>
        <ul className="grid grid-cols-2 gap-3 px-5 pt-2 pb-10 sm:grid-cols-3 md:gap-5 md:px-8 lg:grid-cols-4">
          {designs.map((design) => (
            <li key={design.id} className="relative rounded-2xl border border-line bg-white p-2 has-aria-pressed:border-(--sun) has-aria-pressed:bg-(--butter) hover:border-(--sun)">
              <LivePicture eventId={eventId} design={design} ready={ready} />
              <button type="button" aria-pressed={design.id === value} onClick={() => { onChange(design.id); setOpen(false); }} className="flex min-h-12 w-full items-center justify-between gap-2 px-1.5 text-left leading-tight font-semibold after:absolute after:inset-0 after:rounded-2xl">
                {design.name}{design.id === value && <span aria-hidden="true">✓</span>}
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}
