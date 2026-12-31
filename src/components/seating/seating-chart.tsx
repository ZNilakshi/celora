"use client";

import { useMemo, useState } from "react";
import { EditGuestSheet, type AreaEvent } from "@/components/guests/guest-sheets";
import { useFreshReplies } from "@/components/guests/reply-details";
import { HallDesigns } from "@/components/seating/designs";
import { Floor, floorPoint } from "@/components/seating/floor";
import { Panel } from "@/components/seating/panel";
import { samePick, type Chosen, type Picked, type Piece, type SeatActions } from "@/components/seating/parts";
import { AddManySheet, AreaSheet, TableSheet } from "@/components/seating/sheets";
import { TableList } from "@/components/seating/table-list";
import { useBoard } from "@/components/seating/use-board";
import { useDrag } from "@/components/seating/use-drag";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, buttonClass, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CloseIcon } from "@/components/ui/icons";
import { ChipGroup } from "@/components/ui/chip-group";
import { callApi } from "@/lib/api-client";
import type { GuestView } from "@/lib/guests";
import type { EventType } from "@/lib/invitation";
import { applySeats, AREA_SIZE, countPeople, guestsAt, MAX_CHAIRS, onFloor, personName, seatChanges, seatProblem, tableDrawing, toSeatGuests, type AreaView, type TableView } from "@/lib/seating";

type Open = { what: "many" | "designs" } | { what: "table" | "area" | "guest"; id: string };

export function SeatingChart({ eventId, tables, areas, guests: views, events, kind, published }: {
  eventId: string; tables: TableView[]; areas: AreaView[]; guests: GuestView[]; events: AreaEvent[]; kind: EventType; published: boolean;
}) {
  useFreshReplies();
  const saved = useMemo(() => ({ tables, areas, guests: toSeatGuests(views, eventId) }), [tables, areas, views, eventId]);
  const board = useBoard(eventId, saved);
  const seating = board.shown;
  const [view, setView] = useState<"list" | "floor">("floor");
  const [zoom, setZoom] = useState(0.4);
  const [fitKey, setFitKey] = useState(0);
  const [full, setFull] = useState(false);
  const [chosen, setChosen] = useState<Chosen | null>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const url = `/api/events/${eventId}`;
  const guestOf = (id?: string) => seating.guests.find((guest) => guest.id === id);
  const tableOf = (id?: string) => seating.tables.find((table) => table.id === id);
  const pickedGuest = guestOf(picked?.id);

  function seat({ id, person }: Picked, table: TableView | null, chair?: number) {
    const guest = guestOf(id);
    if (!guest) return;
    if (!table) {
      setPicked(null);
      if (guest.tableId) board.change(() => callApi(`${url}/seating`, "POST", { guestId: id, tableId: null }), { next: (now) => ({ ...now, guests: applySeats(now.guests, [{ id, tableId: null, chairs: [] }]) }) });
      return;
    }
    const problem = seatProblem(table, guest, seating.guests);
    if (problem) return board.setNote({ text: problem, bad: true });
    setPicked(null);
    const changes = seatChanges(table, seating.guests, guest, chair, person);
    if (changes.length === 0) return;
    board.change(() => callApi(`${url}/seating`, "POST", { guestId: id, tableId: table.id, chair, person }), { next: (now) => ({ ...now, guests: applySeats(now.guests, changes) }) });
  }
  const targetOf = (over: string | null) => {
    const [kind, id, chair] = over?.split(":") ?? [];
    return { kind, table: tableOf(id), chair: chair ? Number(chair) : undefined };
  };
  const { start, dragging, ghost } = useDrag<Picked>({
    drop: (item, over) => {
      const { kind, table, chair } = targetOf(over);
      if (kind === "panel") seat(item, null);
      else if (table) seat(item, table, chair);
    },
  });
  const { start: grabPiece, dragging: pieceDrag, ghost: pieceGhost } = useDrag<Piece>({ drop: (piece, _over, point) => { const spot = floorPoint(point); if (spot) addPiece(piece, spot); } });
  /** Dropped with its middle under the pointer. Without a spot it takes the first free place. */
  function addPiece({ name, w, h, table }: Piece, spot?: { x: number; y: number }) {
    const place = spot ? onFloor({ x: spot.x - w / 2, y: spot.y - h / 2 }, { w, h }) : {};
    const body = table ? { count: 1, ...table, ...(name === "Couple's table" || name === "Head table" ? { name } : {}), ...place } : { name, w, h, ...place };
    board.save(() => callApi(`${url}/${table ? "tables" : "areas"}`, "POST", body)).then(() => board.setNote({ text: `${name} added.`, bad: false }), (problem: Error) => board.setNote({ text: problem.message, bad: true }));
  }
  const chosenTable = chosen?.kind === "table" ? tableOf(chosen.id) : undefined;
  const chosenArea = chosen?.kind === "area" ? seating.areas.find((area) => area.id === chosen.id) : undefined;
  function patchTable(table: TableView, change: Partial<TableView>) {
    const next = { ...table, ...change };
    const patch = { ...change, ...onFloor(next, tableDrawing(next)) };
    board.change(() => callApi(`${url}/tables/${table.id}`, "PUT", patch), { key: `edit ${table.id}`, next: (now) => ({ ...now, tables: now.tables.map((item) => (item.id === table.id ? { ...item, ...patch } : item)) }) });
  }
  function patchArea(area: AreaView, w: number, h: number) {
    const size = { w: Math.min(AREA_SIZE.max, Math.max(AREA_SIZE.min, w)), h: Math.min(AREA_SIZE.max, Math.max(AREA_SIZE.min, h)) };
    const patch = { ...size, ...onFloor(area, size) };
    board.change(() => callApi(`${url}/areas/${area.id}`, "PUT", patch), { key: `edit ${area.id}`, next: (now) => ({ ...now, areas: now.areas.map((item) => (item.id === area.id ? { ...item, ...patch } : item)) }) });
  }
  function remove({ kind: what, id }: Chosen) {
    const name = (what === "table" ? tableOf(id) : seating.areas.find((area) => area.id === id))?.name;
    setChosen(null);
    board.change(() => callApi(`${url}/${what}s/${id}`, "DELETE"), { next: (now) => what === "area" ? { ...now, areas: now.areas.filter((area) => area.id !== id) } : {
      ...now, tables: now.tables.filter((table) => table.id !== id), guests: applySeats(now.guests, guestsAt(now.guests, id).map((guest) => ({ id: guest.id, tableId: null, chairs: [] }))),
    } });
    board.setNote({ text: `${name} removed. Undo brings it back.`, bad: false });
  }
  const copy = () => {
    const spot = chosenTable ? { count: 1, seats: chosenTable.seats, shape: chosenTable.shape, group: chosenTable.group, turned: chosenTable.turned } : { name: chosenArea!.name, w: chosenArea!.w, h: chosenArea!.h };
    board.save(() => callApi(`${url}/${chosenTable ? "tables" : "areas"}`, "POST", spot)).then(() => board.setNote({ text: "Copied to the first free place.", bad: false }), (problem: Error) => board.setNote({ text: problem.message, bad: true }));
  };
  const over = dragging?.over ?? null;
  const dragged = guestOf(dragging?.item.id);
  const overTable = targetOf(over).table;
  const pick = (item: Picked) => { board.setNote(null); setChosen(null); setPicked(samePick(picked, item) ? null : item); };

  const choose = (item: Chosen) => { board.setNote(null); setPicked(null); setChosen(chosen?.id === item.id ? null : item); };

  const actions: SeatActions = {
    picked, pickedGuest, chosen, over, overBad: Boolean(dragged && overTable && seatProblem(overTable, dragged, seating.guests)), pick,
    grab: start, grabPiece, addPiece: (piece) => addPiece(piece), addMany: () => setOpen({ what: "many" }), remove,
    onTable: (table) => (picked && pickedGuest ? seat(picked, table) : choose({ kind: "table", id: table.id })),
    onArea: (id) => choose({ kind: "area", id }),
    onChair: (table, chair, sitter) => {
      if (picked && pickedGuest && !samePick(picked, sitter) && (!sitter || pickedGuest.tableId === table.id)) seat(picked, table, chair);
      else if (sitter) pick(sitter);
    },
    seatHere: (table) => picked && seat(picked, table),
    unseat: (guest) => seat({ id: guest.id }, null),
    editTable: (id) => setOpen({ what: "table", id }),
  };

  const seatEveryone = () => board.save(() => callApi<{ seated: number; left: number }>(`${url}/seating/auto`, "POST")).then(
    ({ seated, left }) => board.setNote({ text: `${seated} ${seated === 1 ? "invitation" : "invitations"} seated.${left ? ` ${left} could not be seated: no table has enough free seats together. Add a table.` : ""}`, bad: left > 0 }),
    (problem: Error) => board.setNote({ text: problem.message, bad: true }),
  );
  const waiting = seating.guests.filter((guest) => !guest.tableId && guest.people > 0).length;
  const publish = () => board.save(() => callApi(`${url}/tables`, "PUT", { published: !published })).catch((problem: Error) => board.setNote({ text: problem.message, bad: true }));
  const close = () => setOpen(null);
  const openTable = open?.what === "table" ? tableOf(open.id) : undefined;
  const openArea = open?.what === "area" ? seating.areas.find((area) => area.id === open.id) : undefined;
  const openGuest = open?.what === "guest" ? views.find((guest) => guest.id === open.id) : undefined;
  const empty = seating.tables.length === 0 && seating.areas.length === 0;
  const pickedName = picked && pickedGuest && (picked.person === undefined ? pickedGuest.name : personName({ guest: pickedGuest, person: picked.person }));

  const fitAgain = () => { setFitKey(fitKey + 1); setView("floor"); setChosen(null); };
  const barOpen = Boolean(pickedGuest || chosenTable || chosenArea || board.note);
  const chosenPeople = chosenTable ? countPeople(guestsAt(seating.guests, chosenTable.id)) : 0;
  const small = "min-h-11! px-4! text-[0.9375rem]";

  if (empty) return (
    <Card className="grid grid-cols-1 gap-4">
      <div><h2 className="text-2xl">Choose a hall to start</h2><p>Tables, {kind === "wedding" ? "poruwa, head table, " : ""}buffet and more are placed for you. Then drag anything where you want it.</p></div>
      <HallDesigns eventId={eventId} kind={kind} board={board} onDone={fitAgain} />
    </Card>
  );

  return (
    <div className={`grid grid-cols-1 gap-4 ${barOpen ? "pb-40" : ""}`}>
      <div className={full ? "fixed inset-0 z-40 flex flex-col gap-2 overflow-hidden bg-ivory p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]" : "grid min-w-0 grid-cols-1 gap-4"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!full && <ChipGroup label="View" options={[{ value: "floor", label: "Floor plan" }, { value: "list", label: "List" }]} value={view} onChange={(value) => { setView(value); setChosen(null); }} />}
          <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto">
            <Button className={`${small} px-1! text-sm! sm:px-4!`} onClick={() => setOpen({ what: "designs" })}>Hall designs</Button>
            <Button className={`${small} px-1! text-sm! sm:px-4!`} variant="secondary" disabled={waiting === 0 || seating.tables.length === 0} onClick={seatEveryone}>Seat guests</Button>
            <Button className={`${small} px-1! text-sm! sm:px-4!`} variant="secondary" disabled={!board.canUndo} onClick={() => { setPicked(null); setChosen(null); board.undo(); }}>Undo</Button>
          </div>
        </div>
        <div className={full ? "flex min-h-0 flex-1 flex-col gap-2 lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:grid-rows-1" : "grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]"}>
          <Panel eventId={eventId} kind={kind} seating={seating} actions={actions} className={`${view === "floor" ? "order-2 lg:order-1" : ""} ${full ? "shrink-0 lg:overflow-y-auto" : "lg:sticky lg:top-4"}`} />
          {view === "list" ? <TableList seating={seating} actions={actions} /> : <Floor eventId={eventId} board={board} actions={actions} zoom={zoom} setZoom={setZoom} fitKey={fitKey} adding={Boolean(pieceDrag)} full={full} onFull={() => setFull(!full)} className={`order-1 lg:order-2 ${full ? "flex-1" : ""}`} />}
        </div>
      </div>
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="text-2xl">{published ? "Guests can see their table" : "Guests cannot see their table yet"}</h2><p>{published ? "Each guest sees only their own table on their private link. Changes show at once." : "Show it when the tables are ready."}</p></div>
        <div className="flex flex-wrap gap-2">
          <Button variant={published ? "secondary" : "primary"} disabled={seating.tables.length === 0} onClick={publish}>{published ? "Hide tables" : "Show tables to guests"}</Button>
          <ButtonLink href={`/app/guests/tables/print?event=${eventId}`} variant="secondary">Print or PDF</ButtonLink>
          <a href={`${url}/tables`} download className={buttonClass("secondary")}>Export CSV</a>
        </div>
      </Card>

      {barOpen && (
        <div className={`fixed inset-x-2 z-50 mx-auto grid max-w-2xl grid-cols-1 gap-2 rounded-3xl bg-violet-deep px-4 py-3 text-ivory shadow-xl md:bottom-4 ${full ? "bottom-[max(0.5rem,env(safe-area-inset-bottom))]" : "bottom-[calc(4.6rem+env(safe-area-inset-bottom))]"}`}>
          {board.note && <div className="flex items-center justify-between gap-3"><p role={board.note.bad ? "alert" : "status"} className="min-w-0 font-medium wrap-anywhere">{board.note.text}</p>{!pickedGuest && !chosen && <Button variant="light" className={small} onClick={() => board.setNote(null)}>OK</Button>}</div>}
          {pickedGuest && <>
            <p role="status" className="min-w-0 wrap-anywhere"><strong>{pickedName}</strong>{pickedGuest.tableId ? ". Tap a chair to change places, or another table to move the whole invitation." : `, ${pickedGuest.people} ${pickedGuest.people === 1 ? "person" : "people"}. Tap a table.`}</p>
            <div className="flex flex-wrap gap-2">
              {pickedGuest.tableId && <Button variant="light" className={small} onClick={() => seat({ id: pickedGuest.id }, null)}>Take off table</Button>}
              <Button variant="light" className={small} onClick={() => { setOpen({ what: "guest", id: pickedGuest.id }); setPicked(null); }}>Edit or delete</Button>
              <Button variant="light" className={small} onClick={() => { setPicked(null); board.setNote(null); }}>Cancel</Button>
            </div>
          </>}
          {(chosenTable || chosenArea) && <>
            <div className="flex items-center justify-between gap-3">
              <p role="status" className="min-w-0 truncate"><strong>{(chosenTable ?? chosenArea)!.name}</strong>, {chosenTable ? `${chosenPeople} of ${chosenTable.seats} seats taken` : `${chosenArea!.w} × ${chosenArea!.h} ft`}</p>
              <button type="button" aria-label="Done" onClick={() => setChosen(null)} className="-my-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-violet"><CloseIcon /></button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button variant="light" className={small} onClick={() => setOpen({ what: chosen!.kind, id: chosen!.id })}>Edit</Button>
              {chosenTable && <>
                <Button variant="light" className={small} aria-label="One seat less" disabled={chosenTable.seats <= Math.max(1, chosenPeople)} onClick={() => patchTable(chosenTable, { seats: chosenTable.seats - 1 })}>− Seat</Button>
                <Button variant="light" className={small} aria-label="One seat more" disabled={chosenTable.seats >= MAX_CHAIRS} onClick={() => patchTable(chosenTable, { seats: chosenTable.seats + 1 })}>+ Seat</Button>
                {chosenTable.shape !== "round" && <Button variant="light" className={small} onClick={() => patchTable(chosenTable, { turned: !chosenTable.turned })}>Turn</Button>}
              </>}
              {chosenArea && <>
                <Button variant="light" className={small} onClick={() => patchArea(chosenArea, chosenArea.w - 1, chosenArea.h - 1)}>Smaller</Button>
                <Button variant="light" className={small} onClick={() => patchArea(chosenArea, chosenArea.w + 1, chosenArea.h + 1)}>Bigger</Button>
                <Button variant="light" className={small} onClick={() => patchArea(chosenArea, chosenArea.h, chosenArea.w)}>Turn</Button>
              </>}
              <Button variant="light" className={small} onClick={copy}>Copy</Button>
              <Button variant="light" className={`${small} text-danger!`} onClick={() => remove(chosen!)}>Delete</Button>
            </div>
          </>}
        </div>
      )}
      {dragging && dragged && (
        <div ref={ghost} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-60" style={{ transform: `translate(${dragging.at.x}px, ${dragging.at.y}px)` }}>
          <span className={`block w-max max-w-60 -translate-x-1/2 -translate-y-[130%] rounded-full px-4 py-2 font-semibold shadow-xl ${actions.overBad ? "bg-danger text-white" : "bg-violet text-ivory"}`}>{dragging.item.person === undefined ? `${dragged.name}, ${dragged.people}` : personName({ guest: dragged, person: dragging.item.person })}</span>
        </div>
      )}
      {pieceDrag && (
        <div ref={pieceGhost} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-60" style={{ transform: `translate(${pieceDrag.at.x}px, ${pieceDrag.at.y}px)` }}>
          <span className="grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl border-2 border-indigo bg-indigo-light/80 text-center text-sm font-semibold text-violet-deep" style={{ width: `${pieceDrag.item.w * zoom}rem`, height: `${pieceDrag.item.h * zoom}rem` }}><span className="absolute bottom-full mb-1 rounded-full bg-violet px-3 py-1 whitespace-nowrap text-ivory">{pieceDrag.item.name}</span></span>
        </div>
      )}
      {open?.what === "many" && <AddManySheet eventId={eventId} board={board} onClose={close} />}
      <BottomSheet open={open?.what === "designs"} onClose={close} title="Hall designs"><HallDesigns eventId={eventId} kind={kind} board={board} onDone={() => { close(); fitAgain(); }} /></BottomSheet>
      {openTable && <TableSheet eventId={eventId} board={board} table={openTable} guests={guestsAt(seating.guests, openTable.id)} onClose={close} />}
      {openArea && <AreaSheet eventId={eventId} board={board} area={openArea} onClose={close} />}
      {openGuest && <EditGuestSheet eventId={eventId} events={events} guest={openGuest} onClose={close} />}
    </div>
  );
}
