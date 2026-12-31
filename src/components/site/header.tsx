"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { barLink, TopBar } from "@/components/ui/top-bar";

const KINDS = [["Weddings", "wedding"], ["Birthdays", "birthday"], ["Corporate", "corporate"], ["Baby showers", "baby-shower"]];

const onScroll = (tell: () => void) => {
  addEventListener("scroll", tell, { passive: true });
  return () => removeEventListener("scroll", tell);
};

/** Stays at the top. On the home page it lies over the picture, and turns white when the picture gets small. */
export function SiteHeader() {
  const path = usePathname();
  const moved = useSyncExternalStore(onScroll, () => scrollY > innerHeight * 0.22, () => false);
  const home = path === "/" && !moved;
  return (
    <header className={`sticky -top-11 z-30 md:top-0 print:static ${path === "/" ? "-mb-27 md:-mb-31" : ""} ${home ? "text-ivory" : "text-ink"}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-ivory focus:p-3 focus:text-violet">Skip to content</a>
      <nav aria-label="Events" className="overflow-x-auto bg-indigo text-ivory">
        <ul className="page-width flex justify-between px-2! sm:justify-start sm:gap-2 md:px-7!">
          {KINDS.map(([label, kind]) => <li key={kind}><Link href={`/designs#${kind}`} className="flex min-h-11 items-center rounded-full px-2.5 text-sm font-medium whitespace-nowrap underline-offset-4 hover:underline sm:px-3">{label}</Link></li>)}
          <li className="ml-auto hidden items-center px-3 text-sm text-ivory/85 md:flex">Made in Sri Lanka</li>
        </ul>
      </nav>
      <nav aria-label="Main">
        <TopBar home="/" plain={home} left={<>
          <Link href="/designs" className={barLink}>Designs</Link>
          <span className="hidden sm:block"><Link href="/albums" className={barLink}>Photo websites</Link></span>
          <Link href="/plans" className={barLink}>Plans</Link>
        </>}>
          <Link href="/sign-in" className={barLink}>Sign in</Link>
          <span className="ml-2 hidden md:block"><Link href="/sign-up" className={`flex min-h-11 items-center rounded-full px-5 font-semibold ${home ? "bg-ivory text-violet hover:bg-white" : "bg-violet text-ivory hover:bg-violet-deep"}`}>Create your invitation</Link></span>
        </TopBar>
      </nav>
    </header>
  );
}
