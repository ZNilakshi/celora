"use client";

import Link from "next/link";
import { useState } from "react";
import { AreaArt } from "@/components/seating/area-art";
import { Initials, isOver, samePick, seatsTaken, TableArt, type Piece, type SeatActions } from "@/components/seating/parts";
import { ANSWER_LABELS, sameName } from "@/lib/guests";
import { areaPieces, TABLE_PIECES } from "@/lib/halls";
import type { EventType } from "@/lib/invitation";
import { countPeople, SHAPE_LABELS, tableDrawing, type Seating } from "@/lib/seating";

const MANY = 60;
const chip = "min-h-11 rounded-full px-4 font-medium text-violet aria-pressed:bg-violet aria-pressed:text-ivory";
/** On a phone one row that slides sideways under the hall; beside the hall on a computer. */
const tray = "-mx-4 flex gap-2 overflow-x-auto px-4 py-1 lg:-mx-1 lg:grid lg:grid-cols-1 lg:overflow-x-visible lg:overflow-y-auto lg:px-1";
const card = "touch-manipulation select-none [-webkit-touch-callout:none] rounded-2xl border bg-white text-left hover:border-violet";

/** Guests to seat, things to add, and everything on the floor. Dropping a guest here takes them off their table. */
export function Panel({ eventId, kind, seating, actions, className = "" }: { eventId: string; kind: EventType; seating: Seating; actions: SeatActions; className?: string }) {
  const [tab, setTab] = useState<"guests" | "add" | "hall">("guests");
  const [everyone, setEveryone] = useState(false);
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(MANY);
  const { tables, areas, guests } = seating;
  const waiting = guests.filter((guest) => !guest.tableId);
  const find = sameName(search);
  const found = (everyone ? guests : waiting).filter((guest) => !find || sameName([guest.name, ...guest.names].join(" ")).includes(find));
  const tableName = new Map(tables.map((table) => [table.id, table.name]));
  const pieces: Piece[] = [
    ...TABLE_PIECES.map(({ name, shape, seats }) => { const { w, h } = tableDrawing({ shape, seats, turned: false }); return { name, w, h, table: { shape, seats } }; }),
    ...areaPieces(kind).map(([name, w, h]) => ({ name, w, h })), { name: "Your own area", w: 8, h: 6 },
  ];

  return (
    <section data-drop="panel" aria-label="Guests and things to add" className={`grid min-w-0 grid-cols-1 content-start gap-3 rounded-3xl border bg-paper p-4 ${actions.over === "panel" ? "border-violet bg-mist" : "border-line"} ${className}`}>
      <div role="group" aria-label="Show" className="grid grid-cols-3 rounded-full border border-line p-1">
        {([["guests", "Guests"], ["add", "Add"], ["hall", "In the hall"]] as const).map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`${chip} px-1! text-[0.9375rem] leading-tight`}>{label}</button>)}
      </div>
      {tab === "guests" && <>
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" aria-pressed={!everyone} onClick={() => setEveryone(false)} className={`${chip} px-3!`}>Unseated ({countPeople(waiting)})</button>
          <button type="button" aria-pressed={everyone} onClick={() => setEveryone(true)} className={`${chip} px-3!`}>All ({countPeople(guests)})</button>
          <input type="search" aria-label="Search guests" placeholder="Search guests" value={search} onChange={(event) => { setSearch(event.target.value); setShown(MANY); }} className="min-h-11 min-w-32 flex-1 rounded-full border border-violet/40 bg-white px-4 text-base placeholder:text-ink-soft lg:basis-full" />
        </div>
        <ul data-scroll className={`${tray} lg:max-h-[48vh]`}>
          {found.slice(0, shown).map((guest) => (
            <li key={guest.id} className="w-44 shrink-0 lg:w-auto">
              <button type="button" aria-pressed={samePick(actions.picked, { id: guest.id })} onClick={() => actions.pick({ id: guest.id })} onPointerDown={(event) => actions.grab(event, { id: guest.id })}
                className={`${card} flex h-full min-h-15 w-full min-w-0 items-center gap-2.5 border-line px-2.5 py-2 aria-pressed:border-violet aria-pressed:bg-mist aria-pressed:outline-2 aria-pressed:-outline-offset-2 aria-pressed:outline-violet md:cursor-grab`}>
                <Initials guest={guest} name={guest.name} />
                <span className="min-w-0 flex-1"><span className="line-clamp-2 leading-tight wrap-anywhere">{guest.name}</span><span className="block truncate text-sm text-ink-soft">{guest.tableId ? tableName.get(guest.tableId) : ANSWER_LABELS[guest.answer ?? "waiting"]}</span></span>
                <span className="shrink-0 font-semibold">{guest.people}</span>
              </button>
            </li>
          ))}
          {found.length === 0 && <li className="py-3">{guests.length === 0 ? "Add guests first." : find ? "No guest matches." : "Everyone has a table."}</li>}
          {found.length > shown && <li className="shrink-0"><button type="button" onClick={() => setShown(shown + MANY)} className={`${chip} w-full`}>Show more</button></li>}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <p className="text-sm text-ink-soft">Tap a guest, then a table. Or drag: on a phone, press and hold first.</p>
          <Link href={`/app/guests/add?event=${eventId}`} className="flex min-h-11 items-center font-medium text-violet underline decoration-indigo underline-offset-4">Add guests</Link>
        </div>
      </>}
      {tab === "add" && <>
        <ul data-scroll className={`${tray} lg:max-h-[56vh] lg:grid-cols-2!`}>
          {pieces.map((piece) => (
            <li key={piece.name} className="w-32 shrink-0 lg:w-auto">
              <button type="button" onClick={() => actions.addPiece(piece)} onPointerDown={(event) => actions.grabPiece(event, piece)} aria-label={`Add ${piece.name}, ${piece.table ? `${piece.table.seats} seats` : `${piece.w} by ${piece.h} feet`}`}
                className={`${card} grid h-full w-full content-between gap-1 border-line p-2.5 text-center md:cursor-grab`}>
                <svg viewBox={`-0.2 -0.2 ${piece.w + 0.4} ${piece.h + 0.4}`} aria-hidden="true" className="mx-auto h-14 w-full">
                  {piece.table ? <TableArt {...piece.table} /> : <><rect width={piece.w} height={piece.h} rx=".6" fill="#f7e7df" stroke="#7a0f1f" strokeWidth=".16" /><AreaArt name={piece.name} w={piece.w} h={piece.h} /></>}
                </svg>
                <span className="text-[0.9375rem] leading-tight font-medium">{piece.name}</span>
                <span className="text-sm text-ink-soft">{piece.table ? `${piece.table.seats} seats` : `${piece.w} × ${piece.h} ft`}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <p className="text-sm text-ink-soft">Drag onto the floor, or tap to add.</p>
          <button type="button" onClick={actions.addMany} className="min-h-11 font-medium text-violet underline decoration-indigo underline-offset-4">Add many tables</button>
        </div>
      </>}
      {tab === "hall" && (
        <ul data-scroll className={`${tray} lg:max-h-[60vh]`}>
          {tables.map((table) => (
            <li key={table.id} data-drop={`table:${table.id}`} className="w-44 shrink-0 lg:w-auto">
              <button type="button" aria-label={`${actions.pickedGuest ? `Seat ${actions.pickedGuest.name} at` : "Choose"} ${table.name}, from the list`} onClick={() => actions.onTable(table)}
                className={`${card} flex h-full min-h-15 w-full items-center justify-between gap-3 px-3 py-2 ${isOver(actions.over, table) ? "border-violet bg-mist" : "border-line"}`}>
                <span className="min-w-0"><span className="block truncate">{table.name}</span><span className="block truncate text-sm text-ink-soft">{table.group || SHAPE_LABELS[table.shape]}</span></span>
                <span className="shrink-0 font-semibold">{seatsTaken(table, guests)}/{table.seats}</span>
              </button>
            </li>
          ))}
          {areas.map((area) => (
            <li key={area.id} className="w-44 shrink-0 lg:w-auto">
              <button type="button" aria-label={`Choose ${area.name}, from the list`} onClick={() => actions.onArea(area.id)} className={`${card} flex h-full min-h-15 w-full items-center justify-between gap-3 border-dashed border-violet/50 px-3 py-2`}>
                <span className="min-w-0 truncate">{area.name}</span><span className="shrink-0 text-sm text-ink-soft">{area.w} × {area.h} ft</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
