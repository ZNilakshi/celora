"use client";

import { useState, type FormEvent } from "react";
import type { Board } from "@/components/seating/use-board";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextField } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";
import { AREA_SIZE, MAX_CHAIRS, onFloor, SHAPE_LABELS, SHAPES, tableDrawing, type AreaView, type SeatGuest, type TableShape, type TableView } from "@/lib/seating";

type Props = { eventId: string; board: Board };
const SHAPE_OPTIONS = SHAPES.map((value) => ({ value, label: SHAPE_LABELS[value] }));
const read = (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
};
const number = { type: "number", inputMode: "numeric" } as const;

function GroupField({ board, value = "" }: { board: Board; value?: string }) {
  const known = [...new Set(["Family", "Relatives", "Friends", "Work", ...board.shown.tables.map((table) => table.group)])].filter(Boolean);
  return <><TextField label="Group (optional)" name="group" list="table-groups" maxLength={40} defaultValue={value} autoComplete="off" hint="For example, Bride's family" /><datalist id="table-groups">{known.map((name) => <option key={name} value={name} />)}</datalist></>;
}

function AddTables({ eventId, board, onDone }: Props & { onDone: () => void }) {
  const [shape, setShape] = useState<TableShape>("round");
  const { busy, error, run } = useAction();
  return (
    <form noValidate className="grid grid-cols-1 gap-4" onSubmit={(event) => {
      const values = read(event);
      run(async () => {
        await board.save(() => callApi(`/api/events/${eventId}/tables`, "POST", { ...values, shape, count: Number(values.count), seats: Number(values.seats) }));
        onDone();
      });
    }}>
      <ChipGroup label="Shape" options={SHAPE_OPTIONS} value={shape} onChange={setShape} />
      {shape === "head" && <p className="text-ink-soft">For the couple or the family. Chairs are on one side only, and Seat guests leaves it for you.</p>}
      <div className="grid grid-cols-2 gap-3">
        <TextField key={`count ${shape}`} label="Tables" name="count" {...number} min={1} max={50} defaultValue={1} />
        <TextField key={`seats ${shape}`} label="Seats at each" name="seats" {...number} min={1} max={MAX_CHAIRS} defaultValue={shape === "head" ? 2 : 10} />
      </div>
      <TextField label="Name (optional, for one table)" name="name" maxLength={40} autoComplete="off" />
      <GroupField board={board} />
      <ErrorText>{error}</ErrorText>
      <Button type="submit" disabled={busy} className="justify-self-start">{busy ? "Adding…" : "Add tables"}</Button>
    </form>
  );
}

export function AddManySheet({ onClose, ...props }: Props & { onClose: () => void }) {
  return <BottomSheet open onClose={onClose} title="Add many tables"><AddTables {...props} onDone={onClose} /></BottomSheet>;
}

export function TableSheet({ eventId, board, table, guests, onClose }: Props & { table: TableView; guests: SeatGuest[]; onClose: () => void }) {
  const [shape, setShape] = useState(table.shape);
  const [turned, setTurned] = useState(table.turned);
  const { busy, error, run } = useAction();
  const url = `/api/events/${eventId}/tables/${table.id}`;
  return (
    <BottomSheet open onClose={onClose} title={table.name}>
      <form noValidate className="grid grid-cols-1 gap-4" onSubmit={(event) => {
        const values = read(event);
        const next = { name: values.name, group: values.group, shape, turned: shape !== "round" && turned, seats: Number(values.seats) };
        // A bigger table may not reach past the wall.
        const place = Number.isInteger(next.seats) && next.seats > 0 && next.seats <= MAX_CHAIRS ? onFloor(table, tableDrawing(next)) : {};
        run(async () => { await board.save(() => callApi(url, "PUT", { ...next, ...place })); onClose(); });
      }}>
        <p>{guests.length ? guests.map((guest) => `${guest.name} (${guest.people})`).join(", ") : "Nobody sits here yet."}</p>
        <TextField label="Table name" name="name" maxLength={40} defaultValue={table.name} autoComplete="off" />
        <GroupField board={board} value={table.group} />
        <ChipGroup label="Shape" options={SHAPE_OPTIONS} value={shape} onChange={setShape} />
        {shape !== "round" && <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={turned} onChange={(event) => setTurned(event.target.checked)} className="size-5 accent-violet" />Turn it the other way</label>}
        <TextField label="Seats" name="seats" {...number} min={1} max={MAX_CHAIRS} defaultValue={table.seats} />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save table"}</Button>
        <Button variant="quiet" className="text-danger" disabled={busy} onClick={() => {
          if (window.confirm(`Remove ${table.name}?${guests.length ? " Its guests go back to Unseated." : ""}`)) run(async () => { await board.save(() => callApi(url, "DELETE")); onClose(); });
        }}>Remove table</Button>
      </form>
    </BottomSheet>
  );
}

export function AreaSheet({ eventId, board, area, onClose }: Props & { area: AreaView; onClose: () => void }) {
  const { busy, error, run } = useAction();
  const url = `/api/events/${eventId}/areas/${area.id}`;
  return (
    <BottomSheet open onClose={onClose} title={area.name}>
      <form noValidate className="grid grid-cols-1 gap-4" onSubmit={(event) => {
        const values = read(event);
        const size = { w: Number(values.w), h: Number(values.h) };
        run(async () => { await board.save(() => callApi(url, "PUT", { name: values.name, ...size, ...onFloor(area, { w: Math.min(size.w, AREA_SIZE.max), h: Math.min(size.h, AREA_SIZE.max) }) })); onClose(); });
      }}>
        <TextField label="Name" name="name" maxLength={40} defaultValue={area.name} autoComplete="off" />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Width (feet)" name="w" {...number} min={AREA_SIZE.min} max={AREA_SIZE.max} defaultValue={area.w} />
          <TextField label="Length (feet)" name="h" {...number} min={AREA_SIZE.min} max={AREA_SIZE.max} defaultValue={area.h} />
        </div>
        <p className="text-ink-soft">One square of the floor plan is about 1 foot.</p>
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save area"}</Button>
        <Button variant="quiet" className="text-danger" disabled={busy} onClick={() => run(async () => { await board.save(() => callApi(url, "DELETE")); onClose(); })}>Remove area</Button>
      </form>
    </BottomSheet>
  );
}
