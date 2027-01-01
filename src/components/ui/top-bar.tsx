import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";

export const barLink = "flex min-h-11 min-w-11 items-center justify-center px-2 text-[0.9375rem] font-medium underline-offset-8 hover:underline sm:px-3 sm:text-base";

/** The name on the left and the account on the right. Our public pages have their own: site/header.tsx. */
export function TopBar({ home, plain = false, children }: { home: string; /** With no ground of its own, for use over a picture. */ plain?: boolean; children: ReactNode }) {
  return (
    <div className={`print:hidden ${plain ? "" : "border-b border-line bg-paper/85 text-ink backdrop-blur-lg"}`}>
      <div className="flex min-h-16 items-center px-4 md:min-h-20 md:px-10">
        <Link href={home} className="mr-auto flex min-h-11 items-center"><Logo className="h-9 md:h-11" /></Link>
        <div className="flex items-center">{children}</div>
      </div>
    </div>
  );
}
