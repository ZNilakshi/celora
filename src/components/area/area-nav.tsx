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
    <nav aria-label={label} className="-mx-5 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
      <ul className="flex w-max min-w-full gap-1 rounded-full border border-line bg-white p-1 md:min-w-0">
        {tabs.map(([text, href]) => (
          <li key={href} className="flex-1">
            <Link href={`${href}?event=${eventId}`} aria-current={path === href ? "page" : undefined} className="flex min-h-11 items-center justify-center rounded-full px-2.5 font-medium whitespace-nowrap text-ink-soft hover:bg-mist hover:text-ink aria-[current=page]:bg-(--button) aria-[current=page]:font-semibold aria-[current=page]:text-(--button-ink) md:px-6">{text}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
