"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useId } from "react";

export function EventSwitcher({ choices, current }: { choices: { id: string; label: string }[]; current: string }) {
  const id = useId();
  const path = usePathname();
  const router = useRouter();
  if (choices.length < 2) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <label htmlFor={id} className="font-semibold">Event</label>
      <select id={id} value={current} onChange={(event) => router.push(`${path}?event=${event.target.value}`)} className="min-h-12 max-w-full border border-violet/35 bg-paper px-4 font-semibold text-violet">
        {choices.map((choice) => <option key={choice.id} value={choice.id}>{choice.label}</option>)}
      </select>
    </div>
  );
}

export function AreaTabs({ tabs, eventId, label }: { tabs: readonly (readonly [label: string, href: string])[]; eventId: string; label: string }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="-mx-5 overflow-x-auto px-5 pb-3 md:mx-0 md:px-0 md:pb-5">
      <ul className="flex w-max min-w-full border-b border-line">
        {tabs.map(([text, href]) => (
          <li key={href}>
            <Link href={`${href}?event=${eventId}`} aria-current={path === href ? "page" : undefined} className="flex min-h-12 items-center -mb-px border-b-3 border-transparent px-3 font-medium text-ink-soft hover:text-ink aria-[current=page]:border-violet aria-[current=page]:font-semibold aria-[current=page]:text-violet md:px-5">{text}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
