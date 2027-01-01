"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";

/** A small live picture of the design. The button opens it at full size. */
export function DesignFrame({ eventId, version }: { eventId: string; /** Changes when the design changes, so the frame loads again. */ version: string }) {
  const [open, setOpen] = useState(false);
  const src = `/design-preview/${eventId}`;
  return (
    <div className="grid justify-items-start gap-3">
      <div aria-hidden="true" className="h-80 w-45 overflow-hidden border-4 border-[#2b1114] bg-white">
        <iframe key={version} src={`${src}?cover=1`} title="" tabIndex={-1} loading="lazy" className="pointer-events-none h-[39rem] w-[21.5rem] origin-top-left scale-50 border-0" />
      </div>
      <Button onClick={() => setOpen(true)}>Open the preview</Button>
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
    </div>
  );
}
