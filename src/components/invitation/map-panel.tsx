"use client";

import { useState } from "react";

/** The map loads only when asked for, to save the guest's mobile data. */
export function MapPanel({ query, title, showLabel, directionsLabel }: { query: string; title: string; showLabel: string; directionsLabel: string }) {
  const [shown, setShown] = useState(false);
  const q = encodeURIComponent(query);
  const action = "inline-flex min-h-12 items-center justify-center rounded-(--inv-radius) px-5 font-semibold";
  return (
    <div className="grid gap-4">
      {shown && (
        <iframe
          title={title}
          src={`https://www.google.com/maps?q=${q}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="aspect-4/3 w-full rounded-(--inv-radius) border-0"
        />
      )}
      <div className="flex flex-wrap gap-3 in-[.text-center]:justify-center">
        {!shown && (
          <button type="button" onClick={() => setShown(true)} className={`${action} bg-(--inv-button) text-(--inv-button-ink)`}>
            {showLabel}
          </button>
        )}
        <a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer" className={`${action} border border-current`}>
          {directionsLabel}
        </a>
      </div>
    </div>
  );
}
