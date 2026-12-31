"use client";

import { useState } from "react";
import { CATEGORY_OPTIONS, EventChecks, haveSides, SIDE_OPTIONS, type AreaEvent } from "@/components/guests/guest-sheets";
import { Button, buttonClass, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipGroup } from "@/components/ui/chip-group";
import { SelectField, TextField } from "@/components/ui/field";
import { CloseIcon } from "@/components/ui/icons";
import { ErrorText, useSave } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";
import { parseCsv, readGuestRows, type ImportResult } from "@/lib/guest-import";
import { BATCH, cleanPhone, isPhone, MAX_SEATS, type GuestCategory, type Side } from "@/lib/guests";

type Event = AreaEvent;
type NewGuest = { name: string; phone: string; seats: number; side: Side; category: GuestCategory; eventIds: string[] };
type Row = { key: number; name: string; phone: string; seats: string };
const MAX_FILE = 3 * 1024 * 1024;
const blank = (count: number, from = 0): Row[] => Array.from({ length: count }, (_, i) => ({ key: from + i, name: "", phone: "", seats: "2" }));

export function AddGuests({ eventId, events }: { eventId: string; events: Event[] }) {
  const [way, setWay] = useState<"type" | "file">("type");
  const [result, setResult] = useState<{ added: number; held: NewGuest[] } | null>(null);
  const { busy, error, save } = useSave();

  /** Sends long lists in parts. Guests that look like duplicates come back for a decision. */
  const send = (guests: NewGuest[], allowDuplicates: boolean, done?: () => void) => save(async () => {
    let added = result && allowDuplicates ? result.added : 0;
    if (!allowDuplicates) setResult(null); // the last message is about older guests
    const held: NewGuest[] = [];
    for (let i = 0; i < guests.length; i += BATCH) {
      const part = guests.slice(i, i + BATCH);
      const reply = await callApi<{ added: number; duplicates: number[] }>(`/api/events/${eventId}/guests`, "POST", { guests: part, allowDuplicates });
      added += reply.added;
      held.push(...reply.duplicates.map((index) => part[index]));
    }
    setResult({ added, held });
    done?.();
  });

  return (
    <div className="grid max-w-3xl grid-cols-1 gap-5">
      {result && (
        <Card className="grid grid-cols-1 gap-3">
          <p role="status" className="font-display text-2xl">{result.added === 1 ? "1 guest added" : `${result.added} guests added`}</p>
          {result.held.length > 0 && <>
            <p>These look like guests you already have, so we did not add them: <strong className="wrap-anywhere">{result.held.slice(0, 12).map((guest) => guest.name).join(", ")}{result.held.length > 12 && ` and ${result.held.length - 12} more`}</strong></p>
            <Button variant="secondary" disabled={busy} onClick={() => send(result.held, true)}>Add them anyway</Button>
          </>}
          <ButtonLink href={`/app/guests?event=${eventId}`} variant="quiet" className="justify-self-start">See the guest list</ButtonLink>
        </Card>
      )}
      <ChipGroup label="How to add guests" options={[{ value: "type", label: "Type names" }, { value: "file", label: "Import a file" }]} value={way} onChange={setWay} />
      {way === "type" ? <TypeGuests events={events} eventId={eventId} busy={busy} onSend={send} /> : <ImportGuests events={events} busy={busy} onSend={send} />}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

type Send = (guests: NewGuest[], allowDuplicates: boolean, done?: () => void) => void;

function TypeGuests({ events, eventId, busy, onSend }: { events: Event[]; eventId: string; busy: boolean; onSend: Send }) {
  const [rows, setRows] = useState(() => blank(3));
  const [side, setSide] = useState<Side>("both");
  const [category, setCategory] = useState<GuestCategory>("Family");
  const [eventIds, setEventIds] = useState([eventId]);
  const [problems, setProblems] = useState<Record<number, { name?: string; phone?: string; seats?: string }>>({});
  const change = (key: number, values: Partial<Row>) => {
    setRows(rows.map((row) => (row.key === key ? { ...row, ...values } : row)));
    setProblems({ ...problems, [key]: {} });
  };
  const used = rows.filter((row) => row.name.trim() || row.phone.trim());

  function submit() {
    const found: typeof problems = {};
    for (const row of used) {
      const phone = cleanPhone(row.phone);
      const seats = Number(row.seats);
      const problem = {
        ...(!row.name.trim() && { name: "Enter the name" }), ...(phone && !isPhone(phone) && { phone: "Enter the full number" }),
        ...(!(Number.isInteger(seats) && seats >= 1 && seats <= MAX_SEATS) && { seats: `1 to ${MAX_SEATS}` }),
      };
      if (Object.keys(problem).length) found[row.key] = problem;
    }
    setProblems(found);
    if (Object.keys(found).length || !used.length) return;
    onSend(used.map((row) => ({ name: row.name, phone: row.phone, seats: Number(row.seats), side, category, eventIds })), false, () => setRows(blank(3, Math.max(...rows.map((row) => row.key)) + 1)));
  }

  return (
    <form noValidate className="grid grid-cols-1 gap-5" onSubmit={(event) => { event.preventDefault(); submit(); }}>
      <Card className="grid grid-cols-1 gap-4">
        <h2 className="text-2xl">These guests are</h2>
        <div className="grid grid-cols-2 gap-4">
          {haveSides(events) && <SelectField label="Side" value={side} onChange={(e) => setSide(e.target.value as Side)} options={SIDE_OPTIONS} />}
          <SelectField label="Category" value={category} onChange={(e) => setCategory(e.target.value as GuestCategory)} options={CATEGORY_OPTIONS} />
        </div>
        <EventChecks events={events} value={eventIds} onChange={setEventIds} />
      </Card>
      <ul className="grid grid-cols-1 gap-3">
        {rows.map((row, index) => (
          <li key={row.key} className="relative grid grid-cols-[1fr_5rem] gap-3 border border-line bg-paper p-4 md:grid-cols-[2fr_1.4fr_5rem_auto] md:items-start">
            <div className="col-span-2 md:col-span-1"><TextField label={`Guest ${index + 1}`} placeholder="Mr. and Mrs. Perera" maxLength={80} autoComplete="off" value={row.name} error={problems[row.key]?.name} onChange={(e) => change(row.key, { name: e.target.value })} /></div>
            <TextField label="Phone" type="tel" placeholder="077 123 4567" autoComplete="off" value={row.phone} error={problems[row.key]?.phone} onChange={(e) => change(row.key, { phone: e.target.value })} />
            <TextField label="Seats" type="number" inputMode="numeric" min={1} max={MAX_SEATS} value={row.seats} error={problems[row.key]?.seats} onChange={(e) => change(row.key, { seats: e.target.value })} />
            {rows.length > 1 && <button type="button" aria-label={`Remove guest ${index + 1}`} onClick={() => setRows(rows.filter((item) => item !== row))} className="absolute top-1 right-1 grid size-11 place-items-center text-ink-soft hover:bg-mist md:static md:mt-8"><CloseIcon /></button>}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy || !used.length || !eventIds.length}>{busy ? "Adding…" : used.length ? `Add ${used.length} ${used.length === 1 ? "guest" : "guests"}` : "Add guests"}</Button>
        <Button variant="secondary" onClick={() => setRows([...rows, ...blank(3, Math.max(...rows.map((row) => row.key)) + 1)])}>3 more rows</Button>
      </div>
      {!eventIds.length && <p role="alert" className="text-danger">Choose at least one event.</p>}
    </form>
  );
}

const SAMPLE = "\uFEFFName,Phone,Seats,Side,Category,Events\r\nMr. and Mrs. Perera,0771234567,2,Bride's side,Family,Wedding and homecoming\r\n";
const SAMPLE_ONE_EVENT = "\uFEFFName,Phone,Seats,Category\r\nMr. and Mrs. Perera,0771234567,2,Family\r\n";

function ImportGuests({ events, busy, onSend }: { events: Event[]; busy: boolean; onSend: Send }) {
  const [file, setFile] = useState("");
  const [found, setFound] = useState<ImportResult | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [fallback, setFallback] = useState(events.map((event) => event.id));

  async function read(chosen: File) {
    setFile(chosen.name);
    setFound(null);
    setProblem(null);
    try {
      if (chosen.size > MAX_FILE) throw new Error("This file is too large. Use a file up to 3 MB.");
      const isExcel = /\.xlsx$/i.test(chosen.name);
      if (!isExcel && !/\.(csv|tsv|txt)$/i.test(chosen.name)) throw new Error("Choose an .xlsx or .csv file. In Excel, use “Save as” to change an older .xls file.");
      const rows = isExcel ? (await import("@/lib/excel")).readExcel(new Uint8Array(await chosen.arrayBuffer())) : parseCsv(await chosen.text());
      setFound(readGuestRows(rows));
    } catch (error) {
      setProblem(error instanceof Error && !/zip|xml/i.test(error.message) ? error.message : "We could not read this file. Save it as .xlsx or .csv and try again.");
    }
  }

  return (
    <Card className="grid grid-cols-1 gap-5">
      <div className="grid gap-2">
        <h2 className="text-2xl">Import from Excel or CSV</h2>
        <p>The first row needs column names. Only <strong>Name</strong> is a must. You can also use {haveSides(events) ? "Phone, Seats, Side, Category and Events" : "Phone, Seats and Category"}.</p>
        <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(haveSides(events) ? SAMPLE : SAMPLE_ONE_EVENT)}`} download="guest-list-example.csv" className={buttonClass("quiet", "justify-self-start px-0")}>Download an example file</a>
      </div>
      <label className="grid min-h-28 place-content-center gap-1 border-2 border-dashed border-violet/50 bg-white px-4 py-6 text-center has-focus-visible:outline-3 has-focus-visible:outline-indigo">
        <span className="font-semibold wrap-anywhere text-violet">{file || "Choose a file"}</span>
        <span className="text-ink-soft">.xlsx or .csv</span>
        <input type="file" accept=".xlsx,.csv,.tsv,.txt" className="sr-only" onChange={(event) => { const chosen = event.target.files?.[0]; event.target.value = ""; if (chosen) read(chosen); }} />
      </label>
      <ErrorText>{problem}</ErrorText>
      {found && <>
        {found.problems.length > 0 && (
          <div role="alert" className="border border-danger p-4">
            <p className="font-semibold">{found.problems.length === 1 ? "1 row will be left out" : `${found.problems.length} rows will be left out`}</p>
            <ul className="mt-1">{found.problems.slice(0, 10).map((item) => <li key={item.row}>Row {item.row}: {item.text}</li>)}{found.problems.length > 10 && <li>And {found.problems.length - 10} more.</li>}</ul>
          </div>
        )}
        {found.guests.length > 0 && <>
          <div>
            <p className="font-semibold">{found.guests.length} {found.guests.length === 1 ? "guest is" : "guests are"} ready to add</p>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {found.guests.slice(0, 6).map((guest, i) => <li key={i} className="flex flex-wrap justify-between gap-x-4 py-2"><span className="min-w-0 wrap-anywhere">{guest.name}</span><span className="text-ink-soft">{guest.phone && `+${guest.phone}, `}{guest.seats} {guest.seats === 1 ? "seat" : "seats"}</span></li>)}
              {found.guests.length > 6 && <li className="py-2 text-ink-soft">And {found.guests.length - 6} more</li>}
            </ul>
          </div>
          <div><EventChecks events={events} value={fallback} onChange={setFallback} />{events.length > 1 && <p className="text-ink-soft">Used for rows that do not name an event.</p>}</div>
          <Button disabled={busy || !fallback.length} onClick={() => onSend(found.guests.map(({ events: types, ...guest }) => {
            const named = events.filter((event) => types.some((type) => type === event.type)).map((event) => event.id);
            return { ...guest, eventIds: named.length ? named : fallback };
          }), false, () => { setFound(null); setFile(""); })}>{busy ? "Adding…" : `Add ${found.guests.length} ${found.guests.length === 1 ? "guest" : "guests"}`}</Button>
        </>}
      </>}
    </Card>
  );
}
