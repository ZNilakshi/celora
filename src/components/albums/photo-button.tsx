"use client";

import { useState, type ReactNode } from "react";
import { CloseIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";

export function PhotoButton({ alt, className, large, children }: { alt: string; className: string; large: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-label={`Open the picture: ${alt}`} onClick={() => setOpen(true)} className={`block w-full overflow-hidden transition-opacity hover:opacity-90 ${className}`}>{children}</button>
      <Modal open={open} onClose={() => setOpen(false)} label={alt} className="w-[min(92vw,30rem)] bg-transparent md:w-fit md:max-w-[92vw]">
        <div className="relative">{open && large}
          <button type="button" onClick={() => setOpen(false)} aria-label="Close the picture" className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-white text-ink"><CloseIcon /></button>
        </div>
        <p className="bg-white px-4 py-3 text-ink">{alt}</p>
      </Modal>
    </>
  );
}
