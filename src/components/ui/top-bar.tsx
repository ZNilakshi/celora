import Link from "next/link";
import type { ReactNode } from "react";

export const barLink = "flex min-h-11 min-w-11 items-center justify-center px-2 text-[0.9375rem] font-medium underline-offset-8 hover:underline sm:px-3 sm:text-base";

/** The name, the menu beside it, and the account on the right. */
export function TopBar({ home, left, plain = false, children }: { home: string; left?: ReactNode; /** With no ground of its own, for use over a picture. */ plain?: boolean; children: ReactNode }) {
  return (
    <div className={`print:hidden ${plain ? "" : "border-b border-line bg-paper/85 text-ink backdrop-blur-lg"}`}>
      <div className={`flex min-h-16 items-center px-4 md:min-h-20 md:px-10 ${left ? "mx-auto max-w-(--page,72rem)" : ""}`}>
        <Link href={home} className="mr-auto flex min-h-11 items-center font-display text-[1.75rem] md:mr-6 md:text-4xl">Celora</Link>
        <div className="flex items-center md:mr-auto">{left}</div>
        <div className="flex items-center">{children}</div>
      </div>
    </div>
  );
}
