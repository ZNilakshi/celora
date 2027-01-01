"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";

/** Opens the customer's design at full size. */
export function OpenPreview({ src, name, variant = "primary" }: { src: string; /** Which design, when there are two. */ name?: string; variant?: "primary" | "secondary" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)}>Open the preview{name && <span className="sr-only">: {name}</span>}</Button>
      <Modal open={open} onClose={() => setOpen(false)} label="Your design preview" className="h-dvh max-h-none w-full max-w-none bg-ivory text-ink md:h-[min(92dvh,50rem)] md:w-[24rem] ">
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-5 py-1.5">
              <h2 className="text-2xl">Your design</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close preview" className="-mr-2 grid size-11 place-items-center hover:bg-mist"><CloseIcon /></button>
            </div>
            <iframe src={src} title="Your design" className="min-h-0 w-full flex-1 border-0 bg-white" />
          </div>
        )}
      </Modal>
    </>
  );
}
