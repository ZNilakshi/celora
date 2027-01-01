"use client";

import { useState } from "react";
import { SLIDE } from "@/components/account/slide";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { ErrorText, useSave } from "@/components/ui/submit";
import { VenueFields } from "@/components/ui/venue-fields";
import { callApi } from "@/lib/api-client";
import { isDate, isTime } from "@/lib/draft";

export type Joinable = { id: string; label: string };
export type SecondInput = { existingId: string } | { date: string; time: string; venueName: string; venueAddress: string };
export type SecondValues = { choice: string; date: string; time: string; venueName: string; venueAddress: string };

export const emptySecond = (joinable: Joinable[]): SecondValues => ({ choice: joinable[0]?.id ?? "new", date: "", time: "09:00", venueName: "", venueAddress: "" });

/** Null when the customer chose to add it later. */
export function readSecond({ choice, ...values }: SecondValues, type: string): SecondInput | null {
  if (choice === "later") return null;
  if (choice !== "new") return { existingId: choice };
  if (!isDate(values.date)) throw new Error(`Choose the ${type} date.`);
  if (!isTime(values.time)) throw new Error(`Choose the ${type} start time.`);
  if (!values.venueName.trim()) throw new Error(`Enter the ${type} venue.`);
  return values;
}

/** Date and venue of the other invitation, or one the customer already started. */
export function SecondFields({ type, joinable, values, onChange, canSkip = false }: { canSkip?: boolean; type: string; joinable: Joinable[]; values: SecondValues; onChange: (values: SecondValues) => void }) {
  const set = (changes: Partial<SecondValues>) => onChange({ ...values, ...changes });
  const options = [...joinable, { id: "new", label: `A new ${type} invitation` }, ...(canSkip ? [{ id: "later", label: `No ${type} for now. I can add it later.` }] : [])];
  const option = "flex min-h-12 items-center gap-3 border border-line bg-white px-4 py-2 has-checked:border-violet has-checked:bg-mist has-focus-visible:outline-3 has-focus-visible:outline-indigo";
  return (
    <div className="grid grid-cols-1 gap-4">
      {options.length > 1 && (
        <fieldset className="grid min-w-0 gap-2">
          <legend className="sr-only">Which {type} invitation?</legend>
          {options.map(({ id, label }) => (
            <label key={id} className={option}>
              <input type="radio" name="second" value={id} checked={values.choice === id} onChange={() => set({ choice: id })} className="size-5 shrink-0 accent-violet" />
              {label}
            </label>
          ))}
        </fieldset>
      )}
      {values.choice === "new" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField type="date" label={`Date of the ${type}`} value={values.date} onChange={(e) => set({ date: e.target.value })} />
          <TextField type="time" label={`Start time of the ${type}`} value={values.time} onChange={(e) => set({ time: e.target.value })} />
          <VenueFields label={`Venue of the ${type}`} name={values.venueName} address={values.venueAddress} onChange={set} />
        </div>
      )}
    </div>
  );
}

function AddSecondForm({ eventId, type, joinable, onDone }: { eventId: string; type: string; joinable: Joinable[]; onDone?: () => void }) {
  const [values, setValues] = useState(() => emptySecond(joinable));
  const { busy, error, save } = useSave();
  return (
    <form noValidate className="grid grid-cols-1 gap-4" onSubmit={(event) => {
      event.preventDefault();
      save(async () => callApi(`/api/events/${eventId}/second`, "POST", readSecond(values, type)), onDone);
    }}>
      <SecondFields type={type} joinable={joinable} values={values} onChange={setValues} />
      <ErrorText>{error}</ErrorText>
      <Button type="submit" variant={onDone ? "primary" : "secondary"} disabled={busy}>{busy ? "Adding…" : `Add the ${type}`}</Button>
    </form>
  );
}

/** For a package that is paid, or being checked, and has no second invitation yet. */
export function AddSecondCard({ eventId, type, joinable }: { eventId: string; type: string; joinable: Joinable[] }) {
  return (
    <Card className="grid grid-cols-1 gap-4">
      <h2 className="text-2xl">Add your {type}</h2>
      <p>Your plan includes it, so there is nothing more to pay.</p>
      <AddSecondForm eventId={eventId} type={type} joinable={joinable} />
    </Card>
  );
}

/** The empty space on Home for the other invitation in the plan. */
export function EmptySpace({ eventId, type, joinable, ownDesign = false }: { /** Our team makes it a design too. */ ownDesign?: boolean; eventId: string; type: string; joinable: Joinable[] }) {
  const [open, setOpen] = useState(false);
  return (
    <li className={`${SLIDE} grid grid-cols-1 content-start justify-items-center gap-5`}>
      <div aria-hidden="true" className="grid h-98 w-48 place-items-center rounded-[2.1rem] border-2 border-dashed border-[#b8b19c] bg-ivory/90"><span className="text-5xl font-light text-ink-soft">+</span></div>
      <div className="grid max-w-80 justify-items-center gap-2 text-center">
        <h3 className="text-2xl first-letter:uppercase">{type}</h3>
        <p>In your plan{ownDesign ? ", with its own new design" : ", with its own design and link"}</p>
        <Button className="mt-1" onClick={() => setOpen(true)}>Create the {type}</Button>
      </div>
      <BottomSheet open={open} onClose={() => setOpen(false)} title={`Your ${type}`}>
        <AddSecondForm eventId={eventId} type={type} joinable={joinable} onDone={() => setOpen(false)} />
      </BottomSheet>
    </li>
  );
}
