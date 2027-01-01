"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BottomBar } from "@/components/ui/bottom-bar";
import { GuestsIcon, HomeIcon, MemoriesIcon, PlannerIcon, StudioIcon } from "@/components/ui/icons";
import { SideMenu } from "@/components/ui/side-menu";
import { barLink, TopBar } from "@/components/ui/top-bar";
import { WhatsAppFloat } from "@/components/ui/whatsapp";

// Memories takes Publish's place when it is built. Publish is also on Home.
const ITEMS = [
  { key: "/app", label: "Home", href: "/app", icon: <HomeIcon />, text: "What to do next" },
  { key: "/app/studio", label: "Studio", href: "/app/studio", icon: <StudioIcon />, text: "Edit your invitation" },
  { key: "/app/guests", label: "Guests", href: "/app/guests", icon: <GuestsIcon />, text: "List, replies and tables" },
  { key: "/app/planner", label: "Planner", href: "/app/planner", icon: <PlannerIcon />, text: "Tasks, budget and vendors" },
  { key: "/app/pay", label: "Publish", href: "/app/pay", icon: <MemoriesIcon />, text: "Pay and go live" },
];
const ACCOUNT = ["/app/account", "/app/members", "/app/help"];
// The editor needs the whole screen.
const isEditor = (path: string) => /^\/app\/studio\/./.test(path);

export function AppHeader() {
  const path = usePathname();
  if (isEditor(path)) return null;
  return (
    <header className="print:hidden">
      <TopBar home="/app"><Link href="/app/account" aria-current={ACCOUNT.includes(path) ? "page" : undefined} className={`${barLink} aria-[current=page]:underline`}>Account</Link></TopBar>
    </header>
  );
}

export function AppNav() {
  const path = usePathname();
  const event = useSearchParams().get("event");
  if (isEditor(path)) return null;
  const current = ACCOUNT.includes(path) ? "" : (ITEMS.findLast((item) => path === item.key || path.startsWith(`${item.key}/`))?.key ?? "/app");
  // Going from Guests to Planner stays with the same event.
  const items = ITEMS.map((item) => (event && /guests|planner/.test(item.key) ? { ...item, href: `${item.href}?event=${encodeURIComponent(event)}` } : item));
  return (
    <>
      <SideMenu label="Dashboard" title="Dashboard" items={items} current={items.find((item) => item.key === current)?.href ?? ""} className="hidden md:block" />
      <WhatsAppFloat className="bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-7" />
      <BottomBar items={items} current={current} className="fixed inset-x-0 bottom-0 z-20 md:hidden print:hidden" />
    </>
  );
}
