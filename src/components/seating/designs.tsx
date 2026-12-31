"use client";

import { useState } from "react";
import { HallPicture } from "@/components/seating/hall-picture";
import type { Board } from "@/components/seating/use-board";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";
import { HALL_DESIGNS, HALL_KEYS, hallPlan, type HallDesign } from "@/lib/halls";
import type { EventType } from "@/lib/invitation";
import { countPeople, MAX_CHAIRS, MAX_TABLES } from "@/lib/seating";

/** Ready arrangements, each shown with the tables and areas the host really has. */
export function HallDesigns({ eventId, kind, board, onDone }: { eventId: string; kind: EventType; board: Board; onDone: () => void }) {
  const { tables, areas, guests } = board.shown;
  const present = tables.filter((table) => table.shape !== "head").length;
  const people = countPeople(guests);
  const [design, setDesign] = useState<HallDesign>("dance");
  const [seats, setSeats] = useState("10");
  const [typed, setTyped] = useState<string | null>(null);
  const { busy, error, run } = useAction();
  const perTable = Math.min(MAX_CHAIRS, Math.max(1, Math.round(Number(seats)) || 10));
  const count = typed ?? String(present || Math.min(MAX_TABLES, Math.max(1, Math.ceil(people / perTable))) || 10);
  const wanted = people || present || typed !== null ? count : "10";
  const drawn = Math.min(MAX_TABLES, Math.max(1, Math.round(Number(wanted)) || 1));
  return (
    <form noValidate className="@container grid grid-cols-1 gap-4" onSubmit={(event) => {
      event.preventDefault();
      run(async () => { await board.save(() => callApi(`/api/events/${eventId}/hall`, "POST", { design, count: Number(wanted), seats: Number(seats) })); onDone(); });
    }}>
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Tables" name="count" type="number" inputMode="numeric" min={1} max={MAX_TABLES} value={wanted} onChange={(event) => setTyped(event.target.value)} />
        <TextField label="Seats at each" name="seats" type="number" inputMode="numeric" min={1} max={MAX_CHAIRS} value={seats} onChange={(event) => setSeats(event.target.value)} />
      </div>
      <p className="text-ink-soft">{people > 0 ? `You have ${people} guests so far. ` : ""}{present > 0 ? "Your tables keep their name, seats and guests. Areas you named yourself stay too. Undo brings the old hall back." : "You can change everything later."}</p>
      <div role="radiogroup" aria-label="Hall design" className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
        {HALL_KEYS.map((key) => {
          const plan = hallPlan(kind, key, drawn, perTable, { tables, areas });
          return (
            <label key={key} className="grid min-w-0 content-start gap-2 rounded-2xl border border-line bg-white p-3 has-checked:border-violet has-checked:outline-2 has-checked:outline-violet has-focus-visible:outline-3 has-focus-visible:outline-indigo">
              <input type="radio" name="design" value={key} checked={design === key} onChange={() => setDesign(key)} className="sr-only" />
              {plan ? <HallPicture tables={plan.tables} areas={plan.areas} small label={`${HALL_DESIGNS[key].label}, picture`} className="h-36 w-full lg:h-44" /> : <span className="grid h-36 place-items-center text-center text-sm text-ink-soft lg:h-44">Too many tables for this design</span>}
              <span className="leading-tight font-semibold">{HALL_DESIGNS[key].label}</span>
              <span className="text-sm leading-snug text-ink-soft">{HALL_DESIGNS[key].text}</span>
            </label>
          );
        })}
      </div>
      <ErrorText>{error}</ErrorText>
      <Button type="submit" disabled={busy} className="md:justify-self-start">{busy ? "Arranging…" : "Use this design"}</Button>
    </form>
  );
}
