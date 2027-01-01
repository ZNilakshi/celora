"use client";

import { useId, useState, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { ChevronIcon } from "@/components/ui/icons";

/** A part of the editor. It starts as one line and opens with a tap. What was typed stays while it is closed. */
export function Section({ title, summary, problem, children }: { title: string; /** Shown while it is closed. */ summary?: string; /** Something to correct inside. Shown while it is closed. */ problem?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <Card>
      <h2 className="text-2xl">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="-my-2 flex min-h-12 w-full items-center justify-between gap-3 text-left">
          {title}
          <span className={`grid size-11 shrink-0 place-items-center rounded-full bg-mist text-violet transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}><ChevronIcon /></span>
        </button>
      </h2>
      {!open && (problem || summary) && <p className={`mt-2 truncate ${problem ? "text-danger" : "text-ink-soft"}`}>{problem || summary}</p>}
      <div id={id} hidden={!open} className={open ? "mt-5 grid gap-5" : ""}>{children}</div>
    </Card>
  );
}
