"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { TextField } from "@/components/ui/field";
import { findVenues, type Venue } from "@/lib/venues";

type Changes = { venueName?: string; venueAddress?: string };

/** The venue and its town. Hotels in Sri Lanka are suggested, and choosing one also writes the town. Any other place can be typed. */
export function VenueFields({ label = "Venue", addressLabel = "Town or address (optional)", name, address, error, onChange }: { label?: string; addressLabel?: string; name: string; address: string; error?: string; onChange: (changes: Changes) => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1); // the one chosen with the arrow keys
  const found = open ? findVenues(name) : [];

  function choose([venueName, venueAddress]: Venue) {
    onChange({ venueName, venueAddress });
    setOpen(false);
  }
  function keys(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) { setOpen(true); setActive(0); return; }
      if (found.length) setActive((active + (event.key === "ArrowDown" ? 1 : active < 0 ? 0 : -1) + found.length) % found.length);
    } else if (event.key === "Enter" && found[active]) {
      event.preventDefault();
      choose(found[active]);
    } else if (event.key === "Escape" && found.length) {
      event.preventDefault(); // closes only the list, not the window around it
      setOpen(false);
    }
  }

  return (
    <>
      <div className="relative min-w-0">
        <TextField
          label={label} hint="Choose a hotel, or type any place" error={error} maxLength={80} autoComplete="off" value={name}
          role="combobox" aria-expanded={found.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={found[active] ? `${id}-${active}` : undefined}
          onChange={(event) => { onChange({ venueName: event.target.value }); setActive(-1); setOpen(true); }}
          onFocus={() => { setActive(-1); setOpen(true); }} onBlur={() => setOpen(false)} onKeyDown={keys}
        />
        {found.length > 0 && (
          <ul id={`${id}-list`} role="listbox" aria-label="Hotels in Sri Lanka" className="absolute inset-x-0 top-[5.1rem] z-10 max-h-72 overflow-y-auto rounded-2xl border border-line bg-white p-1.5 shadow-[0_1.2rem_2.5rem_-1rem_rgb(30_38_14/0.45)]">
            {found.map(([hotel, town], i) => (
              // The field keeps the focus, so the list is still there when the tap ends.
              <li key={hotel} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseDown={(event) => event.preventDefault()} onClick={() => choose([hotel, town])} className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-1.5 leading-tight hover:bg-mist aria-selected:bg-mist">
                <span className="font-semibold">{hotel}</span><span className="shrink-0 text-ink-soft">{town}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <TextField label={addressLabel} maxLength={120} autoComplete="off" value={address} onChange={(event) => onChange({ venueAddress: event.target.value })} />
    </>
  );
}
