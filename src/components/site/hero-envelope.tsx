"use client";

import { useId, useState, type CSSProperties } from "react";
import { Envelope } from "@/components/invitation/envelope";

const colours = {
  "--env-paper": "#fffdfa",
  "--env-flap": "#f0f3ff",
  "--env-liner": "#5457e0",
  "--env-ink": "#4b2382",
  "--env-card": "#ffffff",
  "--env-card-ink": "#4b2382",
} as CSSProperties;

function Seal() {
  return (
    <svg viewBox="-30 -30 60 60" aria-hidden="true">
      <circle r="28" fill="#1f1147" stroke="#cfd3ff" strokeWidth="1.5" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path key={angle} d="M0-3C-7-9-6-17 0-21 6-17 7-9 0-3z" transform={`rotate(${angle})`} fill="#cfd3ff" />
      ))}
    </svg>
  );
}

/** Visitors address the envelope to a guest, then open it. */
export function HeroEnvelope() {
  const id = useId();
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  const guest = name.trim() || "Your guest's name";

  return (
    <div style={colours} className="mx-auto grid w-full max-w-sm justify-items-center gap-6">
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Close the envelope" : `Open the envelope for ${guest}`}
        onClick={() => setOpen(!open)}
        className="w-full max-w-[21rem] pt-28"
      >
        <Envelope
          guestName={guest}
          forLabel="For"
          seal={<Seal />}
          open={open}
          card={
            <span className="m-2 flex h-[calc(100%-1rem)] flex-col items-center border border-indigo px-3 pt-3">
              <span className="text-sm">You are invited to the wedding of</span>
              <span className="font-display text-2xl leading-tight">Nethmi &amp; Kavindu</span>
              <span className="text-sm">20 November 2027, Kandy</span>
            </span>
          }
        />
      </button>
      <div className="grid w-full max-w-[21rem] gap-1.5">
        <label htmlFor={id}>Write a guest&apos;s name, then tap the envelope</label>
        <input
          id={id}
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={40}
          autoComplete="off"
          placeholder="Aunty Malini and family"
          className="min-h-12 rounded-xl border border-ivory/50 bg-violet-deep px-4 text-base text-ivory placeholder:text-ivory/70"
        />
      </div>
    </div>
  );
}
