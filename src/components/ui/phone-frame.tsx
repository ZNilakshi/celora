import type { ReactNode } from "react";

/** A phone with a design on its screen. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative rounded-[2.6rem] bg-[#14102a] p-2 shadow-[0_18px_30px_-16px_rgb(43_24_110/0.55)] ring-1 ring-violet/60">
      <span aria-hidden="true" className="absolute top-24 -right-1 h-14 w-1 rounded-r-sm bg-[#14102a]" />
      <span aria-hidden="true" className="absolute top-20 -left-1 h-8 w-1 rounded-l-sm bg-[#14102a]" />
      <span aria-hidden="true" className="absolute top-31 -left-1 h-12 w-1 rounded-l-sm bg-[#14102a]" />
      <div className="overflow-hidden rounded-[2.1rem]">{children}</div>
      <span aria-hidden="true" className="absolute top-3.5 left-1/2 h-3.5 w-14 -translate-x-1/2 rounded-full bg-[#14102a]" />
    </div>
  );
}
