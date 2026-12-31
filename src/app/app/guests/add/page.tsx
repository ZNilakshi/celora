import { AreaHeader, loadArea, type AreaSearch } from "@/components/area/area";
import { AddGuests } from "@/components/guests/add-guests";
import { DataPage } from "@/components/ui/page";

async function Add({ searchParams }: { searchParams: AreaSearch }) {
  const { space } = await loadArea(searchParams);
  return (
    <div className="grid grid-cols-1 gap-6">
      <AreaHeader title="Add guests" area="guests" space={space} help="Add one invitation for each family or guest. Seats is how many people it is for." />
      <AddGuests key={space.event.id} eventId={space.event.id} events={space.events} />
    </div>
  );
}

export default function AddGuestsPage({ searchParams }: PageProps<"/app/guests/add">) {
  return <DataPage><Add searchParams={searchParams} /></DataPage>;
}
