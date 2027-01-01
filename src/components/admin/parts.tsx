import Link from "next/link";
import type { ReactNode } from "react";

export const box = "rounded-3xl border border-line bg-white";

/** One line of a list that opens a page: who it is, what it is about, and its state on the right. */
export function Row({ href, name, children, side }: { href: string; name: string; children: ReactNode; side: ReactNode }) {
  return (
    <li>
      <Link href={href} className={`${box} grid grid-cols-1 items-center gap-x-6 gap-y-2 p-5 transition-colors hover:border-violet sm:grid-cols-[minmax(0,1fr)_auto] md:px-7`}>
        <span className="min-w-0"><span className="block font-display text-2xl wrap-break-word">{name}</span><span className="block wrap-break-word text-ink-soft">{children}</span></span>
        <span className="flex flex-wrap items-center gap-2 sm:justify-end">{side}</span>
      </Link>
    </li>
  );
}

export const Nothing = ({ children }: { children: ReactNode }) => <p className={`${box} px-6 py-10 text-center`}>{children}</p>;
