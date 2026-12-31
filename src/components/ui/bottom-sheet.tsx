"use client";

import type { ReactNode } from "react";
import { CloseIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";

export function BottomSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <Modal open={open} onClose={onClose} label={title} className="sheet rounded-t-[2rem] bg-ivory text-ink">
      <div className="px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-3xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-mist">
            <CloseIcon />
          </button>
        </div>
        {children}
      </div>
    </Modal>
  );
}
