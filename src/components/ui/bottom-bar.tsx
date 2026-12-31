import type { ReactNode } from "react";
import Link from "next/link";
import { GuestsIcon, HomeIcon, MemoriesIcon, PlannerIcon, StudioIcon } from "@/components/ui/icons";

export type BarItem = { key: string; label: string; href: string; icon: ReactNode };

export const APP_BAR: BarItem[] = [
  { key: "home", label: "Home", href: "/app", icon: <HomeIcon /> },
  { key: "studio", label: "Studio", href: "/app/studio", icon: <StudioIcon /> },
  { key: "guests", label: "Guests", href: "/app/guests", icon: <GuestsIcon /> },
  { key: "planner", label: "Planner", href: "/app/planner", icon: <PlannerIcon /> },
  { key: "memories", label: "Memories", href: "/app/memories", icon: <MemoriesIcon /> },
];

/** The five places of the app. The dashboard fixes it to the bottom of the phone. */
export function BottomBar({ items = APP_BAR, current, className = "" }: { items?: BarItem[]; current: string; className?: string }) {
  return (
    <nav aria-label="Main" className={`border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] ${className}`}>
      <ul className="mx-auto flex max-w-lg">
        {items.map((item) => (
          <li key={item.key} className="flex-1">
            <Link
              href={item.href}
              prefetch={false}
              aria-current={item.key === current ? "page" : undefined}
              className="flex min-h-16 flex-col items-center justify-center group gap-1 text-xs font-medium text-ink-soft aria-[current=page]:font-bold aria-[current=page]:text-violet"
            >
              <span className="rounded-full px-4 py-0.5 group-aria-[current=page]:bg-violet group-aria-[current=page]:text-ivory">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
