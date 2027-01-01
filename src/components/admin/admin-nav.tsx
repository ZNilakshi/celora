"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type ToDo = { payments: number; designs: number; albums: number; messages: number };
type Item = { href: string; label: string; count?: number };

/** A quiet list on the left of wide screens, and one row that scrolls on smaller ones. */
export function AdminNav({ todo }: { todo: ToDo }) {
  const path = usePathname();
  const row = useRef<HTMLElement>(null);
  const items: Item[] = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/orders", label: "Payments", count: todo.payments },
    { href: "/admin/designs", label: "Designs", count: todo.designs },
    { href: "/admin/albums", label: "Photo websites", count: todo.albums },
    { href: "/admin/messages", label: "Messages", count: todo.messages },
    { href: "/admin/customers", label: "Customers" },
    { href: "/admin/settings", label: "Bank details" },
  ];
  const current = items.findLast(({ href }) => (href === "/admin" ? path === href : path.startsWith(href)))?.href;
  // On a phone, the page they are on stays in view.
  useEffect(() => {
    const on = row.current?.querySelector<HTMLElement>("[aria-current=page]");
    if (on) row.current!.scrollLeft = on.offsetLeft - (row.current!.clientWidth - on.offsetWidth) / 2;
  }, [current]);
  return (
    <nav ref={row} aria-label="Admin" className="relative mx-5 flex gap-1 overflow-x-auto rounded-full border border-line bg-white p-1 [scrollbar-width:none] md:mx-8 xl:sticky xl:top-8 xl:mr-0 xl:h-fit xl:w-56 xl:shrink-0 xl:flex-col xl:gap-0.5 xl:rounded-none xl:border-0 xl:bg-transparent xl:p-0 print:hidden">
      {items.map((item) => (
        <Link
          key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined} aria-label={item.count ? `${item.label}, ${item.count} to do` : item.label}
          className="group flex min-h-11 shrink-0 items-center gap-2.5 rounded-full px-4 font-medium text-ink-soft hover:text-ink aria-[current=page]:bg-(--sun) aria-[current=page]:text-violet-deep xl:min-h-12 xl:text-lg"
        >
          {item.label}
          {Boolean(item.count) && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-line px-1.5 text-sm font-semibold text-ink xl:ml-auto">{item.count}</span>}
        </Link>
      ))}
    </nav>
  );
}
