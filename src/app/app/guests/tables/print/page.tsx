import type { Metadata } from "next";
import { loadArea, type AreaSearch } from "@/components/area/area";
import { PrintButton } from "@/components/guests/print-button";
import { HallPicture } from "@/components/seating/hall-picture";
import { ButtonLink } from "@/components/ui/button";
import { DataPage } from "@/components/ui/page";
import { coupleNames, eventLabel, startsAt } from "@/lib/draft";
import { formatDate } from "@/lib/invitation";
import { guestsAt } from "@/lib/seating";
import { listAreas, listTables, seatGuests } from "@/server/services/seating";

export const metadata: Metadata = { title: "Table plan" };

async function Plan({ searchParams }: { searchParams: AreaSearch }) {
  const { user, space } = await loadArea(searchParams);
  const { event } = space;
  const [tables, areas, guests] = await Promise.all([listTables(user, event.id), listAreas(user, event.id), seatGuests(user, event.id)]);
  const tableName = (id?: string) => tables.find((table) => table.id === id)?.name ?? "No table yet";
  return (
    <div className="grid grid-cols-1 gap-8">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <PrintButton />
        <ButtonLink href={`/app/guests/tables?event=${event.id}`} variant="secondary">Back to tables</ButtonLink>
        <p className="w-full text-ink-soft">To get a PDF, choose “Save as PDF” in the print window.</p>
      </div>
      <header>
        <h1 className="text-3xl">{coupleNames(event.draft)}: {eventLabel(event.draft).toLowerCase()} tables</h1>
        <p>{formatDate(startsAt(event.draft), "en", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, {event.draft.venueName}</p>
      </header>
      {tables.length + areas.length === 0 ? <p>There are no tables yet.</p> : <>
        <HallPicture tables={tables} areas={areas} guests={guests} label="Floor plan" className="max-h-[60rem] w-full max-w-4xl rounded-none border border-line bg-white" />
        <section>
          <h2 className="mb-3 text-2xl">By table</h2>
          <ul className="columns-1 gap-8 sm:columns-2 print:columns-2">
            {tables.map((table) => (
              <li key={table.id} className="mb-5 break-inside-avoid border-t border-line pt-2">
                <h3 className="text-xl">{table.name}{table.group && <span className="text-base text-ink-soft"> ({table.group})</span>}</h3>
                <ul>{guestsAt(guests, table.id).map((guest) => <li key={guest.id} className="flex justify-between gap-3"><span className="min-w-0 wrap-anywhere">{guest.name}{guest.names.length > 0 && <span className="block text-ink-soft">{guest.names.join(", ")}</span>}</span><span>{guest.people}</span></li>)}</ul>
              </li>
            ))}
          </ul>
        </section>
      </>}
      <section className="break-before-page">
        <h2 className="mb-3 text-2xl">By guest</h2>
        <ul className="columns-1 gap-8 sm:columns-2 print:columns-2">{guests.map((guest) => <li key={guest.id} className="flex break-inside-avoid justify-between gap-3 border-b border-line py-1"><span className="min-w-0 wrap-anywhere">{guest.name}</span><span className="text-right">{tableName(guest.tableId)}</span></li>)}</ul>
      </section>
    </div>
  );
}

export default function PrintTablesPage({ searchParams }: PageProps<"/app/guests/tables/print">) {
  return <DataPage><Plan searchParams={searchParams} /></DataPage>;
}
