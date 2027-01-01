"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronIcon } from "@/components/ui/icons";

/** Parts of the editor that belong together, in one white box. */
export function SectionGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={title} className="min-w-0">
      <p className="mb-3 font-display text-2xl">{title}</p>
      <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">{children}</div>
    </div>
  );
}

/** A part of the editor. It starts as one line and opens with a tap. What was typed stays while it is closed. */
export function Section({ title, summary, problem, children }: { title: string; /** Shown while it is closed. */ summary?: string; /** Something to correct inside. Shown while it is closed. */ problem?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const note = problem || summary;
  return (
    <div>
      <div className={`relative flex items-center gap-4 px-5 py-4 transition-colors md:px-7 ${open ? "bg-(--butter)" : "hover:bg-(--cream)"}`}>
        <div className="min-w-0 flex-1">
          <h2 className="text-[1.375rem] md:text-2xl">
            {/* The whole row can be tapped. */}
            <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-11 w-full items-center text-left after:absolute after:inset-0">{title}</button>
          </h2>
          {!open && note && <p className={`-mt-1 truncate ${problem ? "text-danger" : "text-ink-soft"}`}>{note}</p>}
        </div>
        <span className={`grid size-10 shrink-0 place-items-center rounded-full bg-(--sun) transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}><ChevronIcon /></span>
      </div>
      <div id={id} hidden={!open} className={open ? "grid grid-cols-1 gap-5 px-5 pt-6 pb-7 md:px-7" : ""}>{children}</div>
    </div>
  );
}
