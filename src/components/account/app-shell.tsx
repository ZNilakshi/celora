"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { PLACES } from "@/components/account/places";
import { BottomBar } from "@/components/ui/bottom-bar";
import { Logo } from "@/components/ui/logo";

const ITEMS = Object.values(PLACES).map((place) => ({ ...place, key: place.href as string, href: place.href as string }));
/** Pages without a place of their own in the menu. */
const PART_OF = { "/app/design": "/app/studio", "/app/details": "/app/studio" };
const ACCOUNT = ["/app/account", "/app/members", "/app/help"];

/** The five places. Going from Guests to Planner stays with the same event. */
function usePlaces() {
  const path = usePathname();
  const event = useSearchParams().get("event");
  const part = Object.entries(PART_OF).find(([start]) => path.startsWith(`${start}/`))?.[1];
  const current = part ?? (ACCOUNT.includes(path) ? "" : (ITEMS.findLast((item) => path === item.key || path.startsWith(`${item.key}/`))?.key ?? "/app"));
  const items = ITEMS.map((item) => (event && /guests|planner/.test(item.key) ? { ...item, href: `${item.href}?event=${encodeURIComponent(event)}` } : item));
  return { path, current, items };
}

/** The name, the places (on phones they are in the dock) and the account, in one light row. */
export function AppHeader() {
  const { path, current, items } = usePlaces();
  return (
    <header className="page-width flex min-h-16 items-center justify-between gap-4 md:min-h-24 print:hidden">
      <Link href="/app" className="flex min-h-11 items-center"><Logo className="h-9 md:h-11" /></Link>
      <nav aria-label="Places" className="hidden rounded-full border border-line bg-white p-1 md:block">
        <ul className="flex">
          {items.map((item) => (
            <li key={item.key}><Link href={item.href} title={item.text} aria-current={item.key === current ? "page" : undefined} className="flex min-h-11 items-center gap-2 rounded-full px-3.5 font-medium text-ink-soft hover:text-ink aria-[current=page]:bg-(--sun) aria-[current=page]:font-semibold aria-[current=page]:text-violet-deep lg:px-5">{item.label}</Link></li>
          ))}
        </ul>
      </nav>
      <Link href="/app/account" aria-current={ACCOUNT.includes(path) ? "page" : undefined} className="flex min-h-11 items-center gap-2 rounded-full font-semibold underline-offset-8 hover:underline aria-[current=page]:underline">Account</Link>
    </header>
  );
}

export function AppDock() {
  const { current, items } = usePlaces();
  return (
    <>
      <BottomBar items={items} current={current} className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 md:hidden print:hidden" />
    </>
  );
}
