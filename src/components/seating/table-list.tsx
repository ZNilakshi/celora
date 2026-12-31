"use client";

import { Initials, isOver, samePick, type SeatActions } from "@/components/seating/parts";
import { Button } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";
import { chairPlan, guestsAt, personName, SHAPE_LABELS, type Seating, type Sitter } from "@/lib/seating";

/** Every table as a card with its chairs. */
export function TableList({ seating: { tables, guests }, actions }: { seating: Seating; actions: SeatActions }) {
  const { picked, pickedGuest, over } = actions;
  return (
    <ul className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      {tables.map((table) => {
        const plan = chairPlan(table.seats, guestsAt(guests, table.id));
        const sitters = plan.flatMap((sitter, at): (Sitter & { chair: number })[] => (sitter ? [{ ...sitter, chair: at + 1 }] : []));
        const free = plan.flatMap((sitter, at) => (sitter ? [] : [at + 1]));
        return (
          <li key={table.id} data-drop={`table:${table.id}`} className={`grid grid-cols-1 content-start gap-3 rounded-3xl border bg-paper p-4 ${isOver(over, table) ? (actions.overBad ? "border-danger" : "border-violet bg-mist") : "border-line"}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-xl wrap-anywhere">{table.name}</h2>
                <p className="text-ink-soft">{table.group && `${table.group}, `}{SHAPE_LABELS[table.shape].toLowerCase()}</p>
                {sitters.length > table.seats ? <p className="font-semibold text-danger">{sitters.length} people for {table.seats} seats</p> : <p>{sitters.length} of {table.seats} seats taken</p>}
              </div>
              <Button variant="quiet" aria-label={`Edit ${table.name}`} onClick={() => actions.editTable(table.id)}>Edit</Button>
            </div>
            {sitters.length > 0 && (
              <ol className="grid grid-cols-1">
                {sitters.map((sitter) => {
                  const { guest, person, chair } = sitter;
                  const me = { id: guest.id, person };
                  const name = personName(sitter);
                  return (
                    <li key={`${guest.id}-${person}`} data-drop={`chair:${table.id}:${chair}`} className={`flex items-center gap-1 rounded-xl ${over === `chair:${table.id}:${chair}` ? "bg-indigo-light" : ""}`}>
                      <button type="button" aria-pressed={samePick(picked, me)} onClick={() => actions.pick(me)} onPointerDown={(event) => actions.grab(event, me)}
                        className="flex min-h-12 min-w-0 flex-1 touch-manipulation items-center gap-3 rounded-xl px-2 text-left select-none [-webkit-touch-callout:none] hover:bg-mist aria-pressed:bg-mist aria-pressed:outline-2 aria-pressed:outline-violet md:cursor-grab">
                        <Initials guest={guest} name={name} />
                        {person > 0 && !guest.names[person] ? <span className="min-w-0 flex-1 text-ink-soft"><span className="sr-only">{guest.name}, </span>guest {person + 1}</span> : <span className="min-w-0 flex-1 wrap-anywhere">{name}</span>}
                        <span className="w-6 shrink-0 text-right text-sm text-ink-soft"><span className="sr-only">Chair </span>{chair}</span>
                      </button>
                      {person === 0
                        ? <button type="button" aria-label={`Take ${guest.name} off ${table.name}`} onClick={() => actions.unseat(guest)} className="grid size-11 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-mist"><CloseIcon /></button>
                        : <span className="w-11 shrink-0" />}
                    </li>
                  );
                })}
              </ol>
            )}
            {free.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-ink-soft">Free chairs</span>
                {free.map((chair) => {
                  const look = `grid size-11 place-items-center rounded-full border border-dashed text-sm ${over === `chair:${table.id}:${chair}` ? "border-violet bg-indigo-light" : "border-violet/50 bg-white text-ink-soft"}`;
                  return pickedGuest
                    ? <button key={chair} type="button" data-drop={`chair:${table.id}:${chair}`} aria-label={`Chair ${chair} at ${table.name}, for ${pickedGuest.name}`} onClick={() => actions.onChair(table, chair, null)} className={`${look} hover:border-violet`}>{chair}</button>
                    : <span key={chair} data-drop={`chair:${table.id}:${chair}`} className={look}>{chair}</span>;
                })}
              </div>
            )}
            {pickedGuest && pickedGuest.tableId !== table.id && <Button aria-label={`Seat ${pickedGuest.name} at ${table.name}`} onClick={() => actions.seatHere(table)}>Seat here</Button>}
          </li>
        );
      })}
    </ul>
  );
}
