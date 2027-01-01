"use client";

import type { PointerEvent } from "react";
import { countPeople, guestsAt, initials, tableDrawing, type SeatGuest, type TableShape, type TableView } from "@/lib/seating";

/** One guest, or one person of an invitation who already has a chair. */
export type Picked = { id: string; person?: number };
/** Something from the Add tray that is not on the floor yet. */
export type Piece = { name: string; w: number; h: number; table?: { shape: TableShape; seats: number } };
export type Chosen = { kind: "table" | "area"; id: string };
export type SeatActions = {
  picked: Picked | null;
  pickedGuest?: SeatGuest;
  /** The table or area whose buttons are shown. */
  chosen: Chosen | null;
  /** The place under the pointer while a guest is dragged. */
  over: string | null;
  overBad: boolean;
  grab: (event: PointerEvent, item: Picked) => void;
  grabPiece: (event: PointerEvent, piece: Piece) => void;
  addPiece: (piece: Piece) => void;
  addMany: () => void;
  pick: (item: Picked) => void;
  onTable: (table: TableView) => void;
  onArea: (id: string) => void;
  onChair: (table: TableView, chair: number, sitter: Picked | null) => void;
  seatHere: (table: TableView) => void;
  unseat: (guest: SeatGuest) => void;
  editTable: (id: string) => void;
  remove: (item: Chosen) => void;
};

/** Filled when they are coming, pale for maybe, and a dashed ring while there is no reply. */
export const answerLook = (guest: SeatGuest) =>
  guest.answer === "accept" ? "border-violet bg-violet text-ivory" : guest.answer === "maybe" ? "border-indigo bg-indigo-light text-violet-deep" : "border-dashed border-violet bg-white text-violet";

export function Initials({ guest, name }: { guest: SeatGuest; name: string }) {
  return <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full border text-sm font-semibold ${answerLook(guest)}`}>{initials(name)}</span>;
}

/** A table without its name, for the Add tray. */
export function TableArt({ shape, seats }: { shape: TableShape; seats: number }) {
  const { top, chairs } = tableDrawing({ shape, seats, turned: false });
  return <><rect x={top.x} y={top.y} width={top.w} height={top.h} rx={shape === "round" ? top.w / 2 : 0.6} fill="#fff" stroke="#7a0f1f" strokeWidth=".2" />{chairs.map((chair, i) => <circle key={i} cx={chair.x} cy={chair.y} r=".75" fill="#f3cfc9" stroke="#7a0f1f" strokeWidth=".1" />)}</>;
}

export const seatsTaken = (table: TableView, guests: SeatGuest[]) => countPeople(guestsAt(guests, table.id));
export const isOver = (over: string | null, table: TableView) => over === `table:${table.id}` || Boolean(over?.startsWith(`chair:${table.id}:`));
export const samePick = (a: Picked | null, b: Picked | null) => Boolean(a && b && a.id === b.id && a.person === b.person);
