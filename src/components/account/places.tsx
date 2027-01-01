import type { ReactNode } from "react";
import { Flower } from "@/components/account/flower";
import { GuestsIcon, HomeIcon, PlannerIcon, PublishIcon, StudioIcon } from "@/components/ui/icons";

/** The five places of the dashboard. Each keeps its icon in the menus, on Home and at the top of its own pages. */
export const PLACES = {
  home: { href: "/app", label: "Home", text: "What to do next", icon: <HomeIcon /> },
  studio: { href: "/app/studio", label: "Studio", text: "Edit your invitation", icon: <StudioIcon /> },
  guests: { href: "/app/guests", label: "Guests", text: "List, replies and tables", icon: <GuestsIcon /> },
  planner: { href: "/app/planner", label: "Planner", text: "Tasks, budget and vendors", icon: <PlannerIcon /> },
  publish: { href: "/app/pay", label: "Publish", text: "Pay and go live", icon: <PublishIcon /> },
} as const satisfies Record<string, { href: string; label: string; text: string; icon: ReactNode }>;
export type Place = keyof typeof PLACES;

/** The top of a page: its name in large letters, what it is for, and a real tulip that stands behind what follows. */
export function PlaceTop({ tone = "pale", title, children, action }: { tone?: "pale" | "white"; title: string; /** What this page is for. */ children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="relative min-h-36 pr-24 md:min-h-52 md:pt-4 md:pr-60">
      <Flower kind={tone} className={`absolute -top-3 -z-10 h-60 md:-top-14 md:h-104 ${tone === "white" ? "-right-10 md:right-0" : "-right-2 md:right-8"}`} />
      <h1 className="text-[clamp(2.6rem,6.5vw,5.25rem)] leading-none! wrap-break-word">{title}</h1>
      {children && <div className="mt-3 max-w-lg md:mt-4 md:text-lg">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
