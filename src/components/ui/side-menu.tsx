"use client";

import Link from "next/link";

export type MenuItem = { href: string; label: string; /** What is inside, shown on wide screens. */ text: string; /** Things to do there. */ count?: number };

/** A list down the left side on wide screens, and one row that scrolls on smaller ones. */
export function SideMenu({ label, title, items, current, className = "" }: { label: string; title: string; items: MenuItem[]; current: string; className?: string }) {
  return (
    <div className={`border-b border-line bg-paper xl:w-72 xl:shrink-0 xl:border-r xl:border-b-0 xl:px-4 xl:py-8 print:hidden ${className}`}>
      <p className="hidden px-4 pb-5 font-display text-3xl xl:block">{title}</p>
      <nav aria-label={label} className="flex gap-1 overflow-x-auto px-3 py-2 md:px-8 xl:flex-col xl:overflow-visible xl:p-0">
        {items.map((item) => (
          <Link
            key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined} aria-label={item.count ? `${item.label}, ${item.count} to do` : item.label}
            className="group flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 hover:bg-mist aria-[current=page]:bg-violet aria-[current=page]:text-ivory xl:block xl:rounded-2xl xl:py-3"
          >
            <span className="flex items-center justify-between gap-3">
              <span className="font-semibold">{item.label}</span>
              {Boolean(item.count) && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-indigo px-1.5 text-sm font-semibold text-white group-aria-[current=page]:bg-ivory group-aria-[current=page]:text-violet">{item.count}</span>}
            </span>
            <span className="hidden text-[0.9375rem] text-ink-soft group-aria-[current=page]:text-ivory/85 xl:block">{item.text}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
