import type { ReactNode } from "react";

/** The title of one part of a page, in the middle, with a line or two under it. */
export function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
      <h2 className="text-[clamp(2.25rem,5vw,3.75rem)]">{title}</h2>
      {children && <p className="mx-auto mt-4 max-w-[48ch] text-lg text-ink-soft">{children}</p>}
    </div>
  );
}
