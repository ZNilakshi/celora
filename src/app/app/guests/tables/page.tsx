import { AreaHeader, loadArea, type AreaSearch } from "@/components/area/area";
import { SeatingChart } from "@/components/seating/seating-chart";
import { DataPage } from "@/components/ui/page";
import { listGuests } from "@/server/services/guests";
import { listAreas, listTables } from "@/server/services/seating";

async function TablesContent({ searchParams }: { searchParams: AreaSearch }) {
  const { user, space } = await loadArea(searchParams);
  const id = space.event.id;
  const [tables, areas, guests] = await Promise.all([listTables(user, id), listAreas(user, id), listGuests(user, id, true)]);
  return (
    <div className="grid grid-cols-1 gap-6">
      <AreaHeader title="Tables" area="guests" space={space} help="Plan your hall and seat your guests. Guests who said no are not listed." />
      <SeatingChart key={id} eventId={id} tables={tables} areas={areas} guests={guests} events={space.events} kind={space.event.draft.eventType} published={space.event.seatingPublished} />
    </div>
  );
}

export default function TablesPage({ searchParams }: PageProps<"/app/guests/tables">) {
  return <DataPage><TablesContent searchParams={searchParams} /></DataPage>;
}
